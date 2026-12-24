param(
    [string]$TemplatePath = "scripts\templates\macbook_pro_silver_front.jpg",
    [string]$InputDir = "scripts\source-screenshots\web",
    [string]$OutputDir = "public\images\mockups\web",
    [switch]$SkipExisting
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$csharpCode = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;

public static class LaptopMockupCompositor
{
    private static GraphicsPath CreateRoundedRect(RectangleF bounds, float radius)
    {
        float d = radius * 2f;
        GraphicsPath path = new GraphicsPath();
        if (radius <= 0.1f)
        {
            path.AddRectangle(bounds);
            return path;
        }
        path.AddArc(bounds.X, bounds.Y, d, d, 180, 90);
        path.AddArc(bounds.Right - d, bounds.Y, d, d, 270, 90);
        path.AddArc(bounds.Right - d, bounds.Bottom - d, d, d, 0, 90);
        path.AddArc(bounds.X, bounds.Bottom - d, d, d, 90, 90);
        path.CloseFigure();
        return path;
    }

    private static GraphicsPath CreateTopRoundedRect(RectangleF bounds, float topRadius)
    {
        float d = topRadius * 2f;
        GraphicsPath path = new GraphicsPath();
        path.AddArc(bounds.X, bounds.Y, d, d, 180, 90);
        path.AddArc(bounds.Right - d, bounds.Y, d, d, 270, 90);
        path.AddLine(bounds.Right, bounds.Bottom, bounds.X, bounds.Bottom);
        path.CloseFigure();
        return path;
    }

    private static GraphicsPath CreateMacBookBasePath(float xLeft, float xRight, float yTop, float ySideEnd, float yBottom, float taperIn, float topChamfer)
    {
        GraphicsPath path = new GraphicsPath();
        // Start top-left after tiny chamfer
        path.AddArc(xLeft, yTop, topChamfer * 2f, topChamfer * 2f, 180, 90);
        path.AddArc(xRight - topChamfer * 2f, yTop, topChamfer * 2f, topChamfer * 2f, 270, 90);
        // Right vertical side down to curve start
        path.AddLine(xRight, yTop + topChamfer, xRight, ySideEnd);
        // Right tapered underside Bezier curve
        path.AddBezier(
            new PointF(xRight, ySideEnd),
            new PointF(xRight, yBottom - 1f),
            new PointF(xRight - taperIn * 0.45f, yBottom),
            new PointF(xRight - taperIn, yBottom)
        );
        // Flat bottom underside across to left taper
        path.AddLine(xRight - taperIn, yBottom, xLeft + taperIn, yBottom);
        // Left tapered underside Bezier curve
        path.AddBezier(
            new PointF(xLeft + taperIn, yBottom),
            new PointF(xLeft + taperIn * 0.45f, yBottom),
            new PointF(xLeft, yBottom - 1f),
            new PointF(xLeft, ySideEnd)
        );
        path.CloseFigure();
        return path;
    }

    private static int DetectAppStartY(Bitmap src)
    {
        int x1 = Math.Min(100, src.Width - 1);
        int x2 = Math.Min(600, src.Width - 1);
        int x3 = Math.Min(1200, src.Width - 1);
        for (int y = 80; y < Math.Min(280, src.Height); y++)
        {
            Color c1 = src.GetPixel(x1, y);
            Color c2 = src.GetPixel(x2, y);
            Color c3 = src.GetPixel(x3, y);
            if (c1.R > 200 && c2.R > 200 && c3.R > 200)
            {
                return y;
            }
        }
        return 0;
    }

    private static Bitmap BuildMacOsScreen(Bitmap rawScreenshot, string urlText, int screenW, int screenH)
    {
        Bitmap screen = new Bitmap(screenW, screenH, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(screen))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.CompositingQuality = CompositingQuality.HighQuality;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            // 1. Luxury Editorial Warm macOS Wallpaper (ivory, champagne, soft dusty rose waves)
            using (LinearGradientBrush bg = new LinearGradientBrush(
                new Rectangle(0, 0, screenW, screenH),
                Color.FromArgb(255, 248, 241, 236),
                Color.FromArgb(255, 233, 214, 217),
                32f))
            {
                ColorBlend blend = new ColorBlend();
                blend.Colors = new Color[] {
                    Color.FromArgb(255, 249, 242, 235),
                    Color.FromArgb(255, 243, 229, 224),
                    Color.FromArgb(255, 228, 204, 209),
                    Color.FromArgb(255, 240, 225, 212)
                };
                blend.Positions = new float[] { 0.0f, 0.38f, 0.72f, 1.0f };
                bg.InterpolationColors = blend;
                g.FillRectangle(bg, 0, 0, screenW, screenH);
            }

            DrawSoftGlow(g, new RectangleF(-180, -140, 820, 620), Color.FromArgb(115, 255, 250, 245));
            DrawSoftGlow(g, new RectangleF(screenW - 640, -160, 840, 640), Color.FromArgb(95, 198, 138, 148));
            DrawSoftGlow(g, new RectangleF(screenW * 0.25f, screenH - 360, 920, 560), Color.FromArgb(85, 214, 173, 126));
            DrawSoftGlow(g, new RectangleF(-120, screenH - 420, 660, 520), Color.FromArgb(75, 122, 40, 56));

            // 2. macOS Top Menu Bar
            int menuH = 26;
            using (SolidBrush menuBg = new SolidBrush(Color.FromArgb(196, 253, 249, 246)))
            {
                g.FillRectangle(menuBg, 0, 0, screenW, menuH);
            }
            using (Pen menuBorder = new Pen(Color.FromArgb(35, 92, 31, 43), 1f))
            {
                g.DrawLine(menuBorder, 0, menuH, screenW, menuH);
            }

            using (Font menuBold = new Font("Segoe UI", 9.5f, FontStyle.Bold, GraphicsUnit.Point))
            using (Font menuReg = new Font("Segoe UI", 9.2f, FontStyle.Regular, GraphicsUnit.Point))
            using (SolidBrush menuInk = new SolidBrush(Color.FromArgb(230, 44, 24, 29)))
            using (SolidBrush menuMuted = new SolidBrush(Color.FromArgb(185, 64, 42, 48)))
            {
                g.FillEllipse(menuInk, 16, 8, 9, 9);
                g.DrawString("Safari", menuBold, menuInk, 36, 5);
                g.DrawString("File", menuReg, menuMuted, 88, 5);
                g.DrawString("Edit", menuReg, menuMuted, 124, 5);
                g.DrawString("View", menuReg, menuMuted, 162, 5);
                g.DrawString("History", menuReg, menuMuted, 206, 5);
                g.DrawString("Bookmarks", menuReg, menuMuted, 262, 5);
                g.DrawString("Window", menuReg, menuMuted, 340, 5);

                float rx = screenW - 54;
                g.DrawString("09:41", menuBold, menuInk, rx, 5);

                float bx = rx - 30;
                using (Pen iconPen = new Pen(Color.FromArgb(200, 44, 24, 29), 1.3f))
                using (GraphicsPath bat = CreateRoundedRect(new RectangleF(bx, 8.5f, 20, 9.5f), 2.2f))
                {
                    g.DrawPath(iconPen, bat);
                    g.FillRectangle(menuInk, bx + 2.2f, 10.7f, 14.5f, 5.2f);
                    g.FillRectangle(menuInk, bx + 20.5f, 11.2f, 2f, 4.2f);
                }

                float wx = bx - 22;
                using (Pen wifiPen = new Pen(Color.FromArgb(200, 44, 24, 29), 1.35f))
                {
                    g.DrawArc(wifiPen, wx, 8.5f, 14, 14, 225, 90);
                    g.DrawArc(wifiPen, wx + 2.6f, 11.2f, 8.8f, 8.8f, 225, 90);
                    g.FillEllipse(menuInk, wx + 5.8f, 15.2f, 2.5f, 2.5f);
                }
            }

            // 3. Crop Chrome bar from raw screenshot & compute exact 1:1 aspect ratio window
            int appStartY = DetectAppStartY(rawScreenshot);
            int cropW = rawScreenshot.Width;
            int cropH = rawScreenshot.Height - appStartY;

            int dockH = 46;
            int dockBottomMargin = 12;
            int dockTop = screenH - dockH - dockBottomMargin;

            int winW = 1336;
            int toolbarH = 42;
            int appDrawH = (int)Math.Round(winW * (double)cropH / (double)cropW);
            int winH = toolbarH + appDrawH;

            int availH = dockTop - menuH;
            int winX = (screenW - winW) / 2;
            int winY = menuH + Math.Max(14, (availH - winH) / 2 - 2);
            float winRadius = 12f;

            // Realistic macOS floating window drop shadow
            for (int s = 12; s >= 1; s--)
            {
                float spread = s * 1.9f;
                float yOff = s * 1.35f;
                int alpha = (int)Math.Round(10.0 * Math.Pow((13.0 - s) / 12.0, 1.4));
                RectangleF shadowRect = new RectangleF(
                    winX - spread * 0.55f,
                    winY + yOff - spread * 0.25f,
                    winW + spread * 1.1f,
                    winH + spread * 0.9f
                );
                using (GraphicsPath sp = CreateRoundedRect(shadowRect, winRadius + spread * 0.25f))
                using (SolidBrush sb = new SolidBrush(Color.FromArgb(alpha, 38, 12, 18)))
                {
                    g.FillPath(sb, sp);
                }
            }

            RectangleF winRect = new RectangleF(winX, winY, winW, winH);
            using (GraphicsPath winClip = CreateRoundedRect(winRect, winRadius))
            {
                GraphicsState saved = g.Save();
                g.SetClip(winClip);

                using (LinearGradientBrush tbBg = new LinearGradientBrush(
                    new Rectangle(winX, winY, winW, toolbarH),
                    Color.FromArgb(255, 253, 251, 250),
                    Color.FromArgb(255, 248, 243, 240),
                    90f))
                {
                    g.FillRectangle(tbBg, winX, winY, winW, toolbarH);
                }

                float tlY = winY + (toolbarH - 11f) / 2f;
                DrawTrafficLight(g, winX + 16, tlY, 11f, Color.FromArgb(255, 255, 95, 87), Color.FromArgb(255, 224, 68, 62));
                DrawTrafficLight(g, winX + 35, tlY, 11f, Color.FromArgb(255, 254, 188, 46), Color.FromArgb(255, 222, 159, 32));
                DrawTrafficLight(g, winX + 54, tlY, 11f, Color.FromArgb(255, 40, 200, 64), Color.FromArgb(255, 27, 170, 49));

                using (Pen navPen = new Pen(Color.FromArgb(145, 110, 86, 92), 1.6f))
                {
                    navPen.StartCap = LineCap.Round;
                    navPen.EndCap = LineCap.Round;
                    navPen.LineJoin = LineJoin.Round;
                    float cy = winY + toolbarH / 2f;
                    g.DrawLines(navPen, new PointF[] {
                        new PointF(winX + 90, cy - 4.5f),
                        new PointF(winX + 85.5f, cy),
                        new PointF(winX + 90, cy + 4.5f)
                    });
                    g.DrawLines(navPen, new PointF[] {
                        new PointF(winX + 106, cy - 4.5f),
                        new PointF(winX + 110.5f, cy),
                        new PointF(winX + 106, cy + 4.5f)
                    });
                }

                float pillW = 420f;
                float pillH = 26f;
                float pillX = winX + (winW - pillW) / 2f;
                float pillY = winY + (toolbarH - pillH) / 2f;
                using (GraphicsPath pillPath = CreateRoundedRect(new RectangleF(pillX, pillY, pillW, pillH), 7f))
                using (SolidBrush pillFill = new SolidBrush(Color.FromArgb(255, 241, 234, 230)))
                using (Pen pillBorder = new Pen(Color.FromArgb(120, 214, 198, 192), 1f))
                {
                    g.FillPath(pillFill, pillPath);
                    g.DrawPath(pillBorder, pillPath);
                }

                using (Font urlFont = new Font("Segoe UI", 9.5f, FontStyle.Regular, GraphicsUnit.Point))
                using (SolidBrush urlInk = new SolidBrush(Color.FromArgb(230, 74, 46, 52)))
                using (SolidBrush lockInk = new SolidBrush(Color.FromArgb(170, 116, 86, 92)))
                using (Pen lockPen = new Pen(Color.FromArgb(170, 116, 86, 92), 1.2f))
                {
                    SizeF textSize = g.MeasureString(urlText, urlFont);
                    float totalW = 14f + textSize.Width;
                    float startX = pillX + (pillW - totalW) / 2f;
                    float textY = pillY + (pillH - textSize.Height) / 2f + 0.5f;

                    float lx = startX;
                    float ly = pillY + 8.5f;
                    g.DrawArc(lockPen, lx + 1.5f, ly - 1.5f, 5.5f, 6f, 180, 180);
                    g.FillRectangle(lockInk, lx + 0.5f, ly + 2.5f, 7.5f, 5.5f);

                    g.DrawString(urlText, urlFont, urlInk, startX + 13f, textY);
                }

                using (Pen refPen = new Pen(Color.FromArgb(145, 116, 86, 92), 1.3f))
                {
                    g.DrawArc(refPen, pillX + pillW - 19f, pillY + 8.5f, 9f, 9f, 35, 280);
                }

                using (Pen plusPen = new Pen(Color.FromArgb(150, 116, 86, 92), 1.5f))
                {
                    plusPen.StartCap = LineCap.Round;
                    plusPen.EndCap = LineCap.Round;
                    float px = winX + winW - 24f;
                    float py = winY + toolbarH / 2f;
                    g.DrawLine(plusPen, px - 5f, py, px + 5f, py);
                    g.DrawLine(plusPen, px, py - 5f, px, py + 5f);
                }

                using (Pen divPen = new Pen(Color.FromArgb(255, 234, 224, 218), 1f))
                {
                    g.DrawLine(divPen, winX, winY + toolbarH - 1, winX + winW, winY + toolbarH - 1);
                }

                // 4. Composite 100% Untouched App Screenshot (Exact 1:1 Aspect Ratio)
                Rectangle srcRect = new Rectangle(0, appStartY, cropW, cropH);
                Rectangle dstRect = new Rectangle(winX, winY + toolbarH, winW, appDrawH);
                g.DrawImage(rawScreenshot, dstRect, srcRect, GraphicsUnit.Pixel);

                g.Restore(saved);

                using (Pen winRim = new Pen(Color.FromArgb(65, 92, 31, 43), 1f))
                {
                    g.DrawPath(winRim, winClip);
                }
            }

            // 5. Minimal Frosted Dock
            DrawMinimalDock(g, screenW, dockTop, dockH);

            // 6. Subtle Retina Glass Reflection & Inner Bezel Shadow
            using (GraphicsPath glare = new GraphicsPath())
            {
                glare.AddPolygon(new PointF[] {
                    new PointF(screenW * 0.48f, 0),
                    new PointF(screenW, 0),
                    new PointF(screenW, screenH * 0.85f),
                    new PointF(screenW * 0.72f, screenH * 0.85f)
                });
                using (LinearGradientBrush glareBrush = new LinearGradientBrush(
                    new PointF(screenW * 0.55f, 0),
                    new PointF(screenW * 0.92f, screenH * 0.7f),
                    Color.FromArgb(11, 255, 255, 255),
                    Color.FromArgb(0, 255, 255, 255)))
                {
                    g.FillPath(glareBrush, glare);
                }
            }

            using (LinearGradientBrush topEdge = new LinearGradientBrush(
                new Rectangle(0, 0, screenW, 6), Color.FromArgb(55, 0, 0, 0), Color.FromArgb(0, 0, 0, 0), 90f))
                g.FillRectangle(topEdge, 0, 0, screenW, 6);
            using (LinearGradientBrush botEdge = new LinearGradientBrush(
                new Rectangle(0, screenH - 6, screenW, 6), Color.FromArgb(0, 0, 0, 0), Color.FromArgb(45, 0, 0, 0), 90f))
                g.FillRectangle(botEdge, 0, screenH - 6, screenW, 6);
            using (LinearGradientBrush leftEdge = new LinearGradientBrush(
                new Rectangle(0, 0, 5, screenH), Color.FromArgb(42, 0, 0, 0), Color.FromArgb(0, 0, 0, 0), 0f))
                g.FillRectangle(leftEdge, 0, 0, 5, screenH);
            using (LinearGradientBrush rightEdge = new LinearGradientBrush(
                new Rectangle(screenW - 5, 0, 5, screenH), Color.FromArgb(0, 0, 0, 0), Color.FromArgb(42, 0, 0, 0), 0f))
                g.FillRectangle(rightEdge, screenW - 5, 0, 5, screenH);
        }
        return screen;
    }

    private static void DrawSoftGlow(Graphics g, RectangleF rect, Color centerColor)
    {
        using (GraphicsPath path = new GraphicsPath())
        {
            path.AddEllipse(rect);
            using (PathGradientBrush pgb = new PathGradientBrush(path))
            {
                pgb.CenterColor = centerColor;
                pgb.SurroundColors = new Color[] { Color.FromArgb(0, centerColor.R, centerColor.G, centerColor.B) };
                g.FillPath(pgb, path);
            }
        }
    }

    private static void DrawTrafficLight(Graphics g, float x, float y, float size, Color fill, Color border)
    {
        using (SolidBrush b = new SolidBrush(fill))
        using (Pen p = new Pen(border, 0.7f))
        {
            g.FillEllipse(b, x, y, size, size);
            g.DrawEllipse(p, x, y, size, size);
        }
    }

    private static void DrawMinimalDock(Graphics g, int screenW, int dockY, int dockH)
    {
        int iconCount = 7;
        float iconSize = 31f;
        float iconGap = 11f;
        float padX = 14f;
        float dockW = padX * 2 + iconCount * iconSize + (iconCount - 1) * iconGap;
        float dockX = (screenW - dockW) / 2f;

        RectangleF dockRect = new RectangleF(dockX, dockY, dockW, dockH);

        using (GraphicsPath sp = CreateRoundedRect(new RectangleF(dockX - 2, dockY + 3, dockW + 4, dockH + 3), 15f))
        using (SolidBrush sb = new SolidBrush(Color.FromArgb(28, 42, 16, 22)))
        {
            g.FillPath(sb, sp);
        }

        using (GraphicsPath dp = CreateRoundedRect(dockRect, 14f))
        using (SolidBrush df = new SolidBrush(Color.FromArgb(165, 255, 250, 246)))
        using (Pen db = new Pen(Color.FromArgb(170, 255, 255, 255), 1.1f))
        {
            g.FillPath(df, dp);
            g.DrawPath(db, dp);
        }

        Color[] topColors = new Color[] {
            Color.FromArgb(255, 86, 168, 245),
            Color.FromArgb(255, 62, 154, 240),
            Color.FromArgb(255, 118, 42, 58),
            Color.FromArgb(255, 244, 238, 233),
            Color.FromArgb(255, 248, 210, 102),
            Color.FromArgb(255, 96, 186, 128),
            Color.FromArgb(255, 168, 164, 168)
        };
        Color[] botColors = new Color[] {
            Color.FromArgb(255, 48, 124, 220),
            Color.FromArgb(255, 36, 110, 212),
            Color.FromArgb(255, 74, 21, 33),
            Color.FromArgb(255, 232, 222, 216),
            Color.FromArgb(255, 235, 182, 62),
            Color.FromArgb(255, 60, 154, 96),
            Color.FromArgb(255, 126, 122, 128)
        };

        float iconY = dockY + 5.5f;
        for (int i = 0; i < iconCount; i++)
        {
            float ix = dockX + padX + i * (iconSize + iconGap);
            RectangleF ir = new RectangleF(ix, iconY, iconSize, iconSize);
            using (GraphicsPath ip = CreateRoundedRect(ir, 7.5f))
            using (LinearGradientBrush ib = new LinearGradientBrush(ir, topColors[i], botColors[i], 90f))
            {
                g.FillPath(ib, ip);
            }

            if (i == 1)
            {
                using (Pen cp = new Pen(Color.FromArgb(230, 255, 255, 255), 1.5f))
                {
                    g.DrawEllipse(cp, ix + 6f, iconY + 6f, iconSize - 12f, iconSize - 12f);
                }
                using (SolidBrush nb = new SolidBrush(Color.FromArgb(235, 255, 96, 86)))
                {
                    g.FillPolygon(nb, new PointF[] {
                        new PointF(ix + iconSize * 0.5f, iconY + 9f),
                        new PointF(ix + iconSize * 0.62f, iconY + iconSize * 0.5f),
                        new PointF(ix + iconSize * 0.5f, iconY + iconSize - 9f),
                        new PointF(ix + iconSize * 0.38f, iconY + iconSize * 0.5f)
                    });
                }
                using (SolidBrush dot = new SolidBrush(Color.FromArgb(200, 74, 23, 33)))
                {
                    g.FillEllipse(dot, ix + iconSize / 2f - 2f, dockY + dockH - 6.5f, 4f, 4f);
                }
            }
            else if (i == 2)
            {
                using (Pen gp = new Pen(Color.FromArgb(240, 232, 192, 122), 1.5f))
                {
                    g.DrawEllipse(gp, ix + 8f, iconY + 8f, iconSize - 16f, iconSize - 16f);
                }
                using (SolidBrush dot = new SolidBrush(Color.FromArgb(200, 92, 31, 43)))
                {
                    g.FillEllipse(dot, ix + iconSize / 2f - 2f, dockY + dockH - 6.5f, 4f, 4f);
                }
            }
            else if (i == 3)
            {
                using (GraphicsPath ch = CreateRoundedRect(new RectangleF(ix, iconY, iconSize, 9f), 4f))
                using (SolidBrush cb = new SolidBrush(Color.FromArgb(235, 198, 68, 76)))
                {
                    g.FillPath(cb, ch);
                }
            }
        }
    }

    private static void DrawSoftEllipticalShadow(Graphics g, RectangleF rect, int maxAlpha)
    {
        using (GraphicsPath path = new GraphicsPath())
        {
            path.AddEllipse(rect);
            using (PathGradientBrush pgb = new PathGradientBrush(path))
            {
                pgb.CenterColor = Color.FromArgb(maxAlpha, 28, 16, 20);
                pgb.SurroundColors = new Color[] { Color.FromArgb(0, 28, 16, 20) };
                pgb.FocusScales = new PointF(0.65f, 0.25f);
                g.FillPath(pgb, path);
            }
        }
    }

    public static void RenderMockup(string templatePath, string screenshotPath, string outputPath, string urlText)
    {
        // Tight clean crop around the MacBook Pro on the 1344x756 template, upscaled 2.0x => 1960x1180 transparent PNG
        int cropX = 182, cropY = 98, cropW = 980, cropH = 590;
        float scale = 2.0f;
        int outW = (int)(cropW * scale); // 1960
        int outH = (int)(cropH * scale); // 1180

        // Helper mapping from original 1344x756 coordinates to output coordinates
        Func<float, float> mx = x => (x - cropX) * scale;
        Func<float, float> my = y => (y - cropY) * scale;

        // Exact screen bezel opening in original 1344x756: x=328..1015 (w=688), y=154..588 (h=435)
        int bezelX = (int)Math.Round(mx(328f));
        int bezelY = (int)Math.Round(my(154f));
        int bezelW = (int)Math.Round(688f * scale); // 1376
        int bezelH = (int)Math.Round(435f * scale); // 870

        int innerPad = 2;
        int dispX = bezelX + innerPad;
        int dispY = bezelY + innerPad;
        int dispW = bezelW - innerPad * 2; // 1372
        int dispH = bezelH - innerPad * 2; // 866

        using (Bitmap template = new Bitmap(templatePath))
        using (Bitmap rawShot = new Bitmap(screenshotPath))
        using (Bitmap upscaledLaptop = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
        using (Bitmap canvas = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
        {
            // Step 1: Prepare upscaled source template
            using (Graphics gu = Graphics.FromImage(upscaledLaptop))
            {
                gu.InterpolationMode = InterpolationMode.HighQualityBicubic;
                gu.PixelOffsetMode = PixelOffsetMode.HighQuality;
                gu.CompositingQuality = CompositingQuality.HighQuality;
                gu.DrawImage(template, new Rectangle(0, 0, outW, outH), new Rectangle(cropX, cropY, cropW, cropH), GraphicsUnit.Pixel);
            }

            using (Graphics g = Graphics.FromImage(canvas))
            {
                g.Clear(Color.Transparent);
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.CompositingQuality = CompositingQuality.HighQuality;

                // Step 2: Realistic translucent ambient floor shadow (works seamlessly on ANY background!)
                float baseCenterX = mx(671.5f);
                float floorY = my(654f);
                // Wide soft ambient shadow
                DrawSoftEllipticalShadow(g, new RectangleF(mx(198f), floorY - 12f, 947f * scale, 56f), 42);
                // Mid contact shadow
                DrawSoftEllipticalShadow(g, new RectangleF(mx(228f), floorY - 8f, 887f * scale, 30f), 72);
                // Tight dark occlusion directly under feet & underside
                DrawSoftEllipticalShadow(g, new RectangleF(mx(252f), floorY - 5f, 840f * scale, 15f), 115);

                // Step 3: Draw cleanly masked Rubber Feet (left & right) directly beneath base
                float footY = my(645.5f);
                float footH = 9.0f * scale;
                RectangleF leftFoot = new RectangleF(mx(266f), footY, 64f * scale, footH);
                RectangleF rightFoot = new RectangleF(mx(1013f), footY, 64f * scale, footH);
                using (GraphicsPath lfPath = CreateRoundedRect(leftFoot, 4.0f * scale))
                using (GraphicsPath rfPath = CreateRoundedRect(rightFoot, 4.0f * scale))
                using (LinearGradientBrush footBrush = new LinearGradientBrush(
                    new RectangleF(0, footY, 10, footH),
                    Color.FromArgb(255, 36, 36, 38),
                    Color.FromArgb(255, 16, 16, 18),
                    90f))
                {
                    g.FillPath(footBrush, lfPath);
                    g.FillPath(footBrush, rfPath);
                }

                // Step 4: Clip photorealistic MacBook Lid (inset 0.6px inward from studio rim to eliminate 100% of cream halo)
                RectangleF lidRect = new RectangleF(
                    mx(304.2f),
                    my(120.2f),
                    (1038.8f - 304.2f) * scale,
                    (622.0f - 120.2f) * scale
                );
                using (GraphicsPath lidClip = CreateTopRoundedRect(lidRect, 20.5f * scale))
                {
                    GraphicsState stLid = g.Save();
                    g.SetClip(lidClip);
                    g.DrawImage(upscaledLaptop, 0, 0);
                    g.Restore(stLid);

                    // Crisp subtle metallic outer bevel highlight so edges look razor-clean on light AND dark backgrounds
                    using (Pen lidEdge = new Pen(Color.FromArgb(90, 145, 145, 148), 1.2f))
                    {
                        g.DrawPath(lidEdge, lidClip);
                    }
                }

                // Step 5: Clip photorealistic MacBook Aluminum Base (tapered exact profile, zero cream halo)
                using (GraphicsPath baseClip = CreateMacBookBasePath(
                    mx(220.6f),
                    mx(1122.4f),
                    my(620.4f),
                    my(635.2f),
                    my(647.8f),
                    30.0f * scale,
                    2.2f * scale))
                {
                    GraphicsState stBase = g.Save();
                    g.SetClip(baseClip);
                    g.DrawImage(upscaledLaptop, 0, 0);
                    g.Restore(stBase);

                    using (Pen baseEdge = new Pen(Color.FromArgb(80, 120, 120, 124), 1.1f))
                    {
                        g.DrawPath(baseEdge, baseClip);
                    }
                }

                // Step 6: Pitch-black bezel backing over the blank screen opening + crisp macOS display
                using (SolidBrush bezelBlack = new SolidBrush(Color.FromArgb(255, 6, 6, 8)))
                {
                    g.FillRectangle(bezelBlack, bezelX, bezelY, bezelW, bezelH);
                }

                using (Bitmap macScreen = BuildMacOsScreen(rawShot, urlText, dispW, dispH))
                using (GraphicsPath dispClip = CreateRoundedRect(new RectangleF(dispX, dispY, dispW, dispH), 4f))
                {
                    GraphicsState saved = g.Save();
                    g.SetClip(dispClip);
                    g.DrawImage(macScreen, dispX, dispY, dispW, dispH);
                    g.Restore(saved);
                }
            }

            string dir = Path.GetDirectoryName(outputPath);
            if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir))
            {
                Directory.CreateDirectory(dir);
            }
            canvas.Save(outputPath, ImageFormat.Png);
        }
    }
}
"@

Add-Type -TypeDefinition $csharpCode -ReferencedAssemblies System.Drawing

$jobs = @(
    @{ Input = "beranda.png";           Output = "mockup-web-beranda.png";           Url = "app.yukplanning.tech" },
    @{ Input = "tabungan.png";          Output = "mockup-web-tabungan.png";          Url = "app.yukplanning.tech/tabungan" },
    @{ Input = "anggaran.png";          Output = "mockup-web-anggaran.png";          Url = "app.yukplanning.tech/anggaran" },
    @{ Input = "todo.png";              Output = "mockup-web-todo.png";              Url = "app.yukplanning.tech/todo-list" },
    @{ Input = "milestone.png";         Output = "mockup-web-milestone.png";         Url = "app.yukplanning.tech/milestone" },
    @{ Input = "fitur daftar tamu.png"; Output = "mockup-web-daftar-tamu.png";       Url = "app.yukplanning.tech/daftar-tamu" },
    @{ Input = "vendorhub.png";         Output = "mockup-web-vendor-hub.png";        Url = "app.yukplanning.tech/vendor-hub" },
    @{ Input = "katalog seserahan.png"; Output = "mockup-web-katalog-seserahan.png"; Url = "app.yukplanning.tech/katalog-seserahan" },
    @{ Input = "task seserahan.png";    Output = "mockup-web-task-seserahan.png";    Url = "app.yukplanning.tech/seserahan" },
    @{ Input = "masterplan.png";        Output = "mockup-web-master-plan.png";       Url = "app.yukplanning.tech/master-plan" },
    @{ Input = "whatsapp.png";          Output = "mockup-web-template-wa.png";       Url = "app.yukplanning.tech/template-whatsapp" },
    @{ Input = "tim.png";               Output = "mockup-web-tim.png";               Url = "app.yukplanning.tech/tim-panitia" },
    @{ Input = "notifikasi.png";        Output = "mockup-web-notifikasi.png";        Url = "app.yukplanning.tech/notifikasi" }
)

$absTemplate = (Resolve-Path $TemplatePath).Path
$absInputDir = (Resolve-Path $InputDir).Path
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$absOutputDir = (Resolve-Path $OutputDir).Path

foreach ($job in $jobs) {
    $inFile = Join-Path $absInputDir $job.Input
    $outFile = Join-Path $absOutputDir $job.Output
    if ($SkipExisting -and (Test-Path $outFile)) {
        continue
    }
    if (-not (Test-Path $inFile)) {
        Write-Warning "Skipping missing file: $inFile"
        continue
    }
    [LaptopMockupCompositor]::RenderMockup($absTemplate, $inFile, $outFile, $job.Url)
    $sizeKB = [math]::Round((Get-Item $outFile).Length / 1KB, 1)
    Write-Output "Generated transparent PNG: $($job.Output) (${sizeKB} KB)"
}
