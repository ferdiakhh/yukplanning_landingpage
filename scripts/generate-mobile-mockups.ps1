param(
    [string]$InputDir = "scripts\source-screenshots\mobile",
    [string]$OutputDir = "public\images\mockups\mobile",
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

public static class IPhoneMockupCompositor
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

    // Seamlessly removes only the Android status bar icons (y=24..82) via vertical linear interpolation
    // so the soft diagonal rose background wave remains 100% continuous, then renders crisp iOS 18 status bar + Dynamic Island.
    private static Bitmap PrepareIosScreen(Bitmap rawShot)
    {
        int w = rawShot.Width;
        int h = rawShot.Height;
        Bitmap clean = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(clean))
        {
            g.DrawImage(rawShot, 0, 0, w, h);
        }

        // Cleanly interpolate over left Android status icons (x=38..245) and right Android status icons (x=785..1048)
        int yTop = 22;
        int yBot = 84;
        int[][] bands = new int[][] {
            new int[] { 38, 245 },
            new int[] { 785, 1048 }
        };

        foreach (int[] band in bands)
        {
            int xStart = Math.Max(0, band[0]);
            int xEnd = Math.Min(w - 1, band[1]);
            for (int x = xStart; x <= xEnd; x++)
            {
                Color cTop = clean.GetPixel(x, yTop);
                Color cBot = clean.GetPixel(x, yBot);
                for (int y = yTop + 1; y < yBot; y++)
                {
                    float t = (float)(y - yTop) / (float)(yBot - yTop);
                    int r = (int)Math.Round(cTop.R * (1f - t) + cBot.R * t);
                    int gVal = (int)Math.Round(cTop.G * (1f - t) + cBot.G * t);
                    int b = (int)Math.Round(cTop.B * (1f - t) + cBot.B * t);
                    clean.SetPixel(x, y, Color.FromArgb(255, r, gVal, b));
                }
            }
        }

        // Detect if screen has dark modal scrim at top so iOS status ink stays harmonious
        Color sampleTop = clean.GetPixel(120, 45);
        bool isDimmedScrim = (sampleTop.R + sampleTop.G + sampleTop.B) / 3 < 160;
        Color inkColor = isDimmedScrim
            ? Color.FromArgb(230, 26, 22, 24)
            : Color.FromArgb(242, 34, 18, 24);

        using (Graphics g = Graphics.FromImage(clean))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;

            // 1. iOS 18 Time ("9:41") centered in left ear
            using (Font timeFont = new Font("Segoe UI", 32f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (SolidBrush inkBrush = new SolidBrush(inkColor))
            {
                string timeStr = "9:41";
                SizeF ts = g.MeasureString(timeStr, timeFont);
                float tx = 184f - ts.Width / 2f;
                float ty = 63f - ts.Height / 2f;
                g.DrawString(timeStr, timeFont, inkBrush, tx, ty);

                // 2. Right ear: 4 Cellular Signal Bars + Wi-Fi + iOS Rounded Battery Pill
                // Cellular signal bars (ascending)
                float sigX = 808f;
                float sigBaseY = 74f;
                float[] barHeights = new float[] { 11f, 16f, 21f, 26f };
                for (int i = 0; i < 4; i++)
                {
                    float bx = sigX + i * 10.8f;
                    float bh = barHeights[i];
                    using (GraphicsPath bp = CreateRoundedRect(new RectangleF(bx, sigBaseY - bh, 7.4f, bh), 2.2f))
                    {
                        g.FillPath(inkBrush, bp);
                    }
                }

                // Wi-Fi arcs
                float wx = 869f;
                float wy = 50f;
                using (Pen wp = new Pen(inkColor, 4.2f))
                {
                    wp.StartCap = LineCap.Round;
                    wp.EndCap = LineCap.Round;
                    g.DrawArc(wp, wx, wy, 38f, 38f, 225, 90);
                    g.DrawArc(wp, wx + 7.5f, wy + 8f, 23f, 23f, 225, 90);
                }
                g.FillEllipse(inkBrush, wx + 15.8f, wy + 18.8f, 6.4f, 6.4f);

                // iOS Battery Pill (100% charged)
                float batX = 926f;
                float batY = 50f;
                float batW = 55f;
                float batH = 26f;
                using (Pen batPen = new Pen(Color.FromArgb(145, inkColor.R, inkColor.G, inkColor.B), 2.6f))
                using (GraphicsPath batOuter = CreateRoundedRect(new RectangleF(batX, batY, batW, batH), 7.5f))
                {
                    g.DrawPath(batPen, batOuter);
                }
                using (GraphicsPath batFill = CreateRoundedRect(new RectangleF(batX + 4.5f, batY + 4.5f, batW - 9f, batH - 9f), 4f))
                {
                    g.FillPath(inkBrush, batFill);
                }
                // Battery positive cap
                using (GraphicsPath batCap = CreateRoundedRect(new RectangleF(batX + batW + 3f, batY + 8.5f, 4.5f, 9f), 2f))
                using (SolidBrush capBrush = new SolidBrush(Color.FromArgb(145, inkColor.R, inkColor.G, inkColor.B)))
                {
                    g.FillPath(capBrush, batCap);
                }
            }

            // 3. Authentic iPhone 16 Pro Dynamic Island Pill (pure obsidian black, centered at top)
            float diW = 306f;
            float diH = 84f;
            float diX = (w - diW) / 2f;
            float diY = 23f;
            RectangleF diRect = new RectangleF(diX, diY, diW, diH);
            using (GraphicsPath diPath = CreateRoundedRect(diRect, diH / 2f))
            using (SolidBrush diBlack = new SolidBrush(Color.FromArgb(255, 4, 4, 6)))
            {
                g.FillPath(diBlack, diPath);
                using (Pen diRim = new Pen(Color.FromArgb(26, 255, 255, 255), 1.0f))
                {
                    g.DrawPath(diRim, diPath);
                }
            }

            // Realistic TrueDepth front camera lens inside Dynamic Island (right side)
            float camSize = 36f;
            float camX = diX + diW - 58f;
            float camY = diY + (diH - camSize) / 2f;
            using (SolidBrush lensOuter = new SolidBrush(Color.FromArgb(255, 18, 22, 32)))
            {
                g.FillEllipse(lensOuter, camX, camY, camSize, camSize);
            }
            using (GraphicsPath lp = new GraphicsPath())
            {
                lp.AddEllipse(camX + 5f, camY + 5f, camSize - 10f, camSize - 10f);
                using (PathGradientBrush lensGlass = new PathGradientBrush(lp))
                {
                    lensGlass.CenterColor = Color.FromArgb(255, 36, 62, 112);
                    lensGlass.SurroundColors = new Color[] { Color.FromArgb(255, 10, 14, 24) };
                    lensGlass.CenterPoint = new PointF(camX + 14f, camY + 14f);
                    g.FillPath(lensGlass, lp);
                }
            }
            // Pinpoint sapphire lens catchlight reflection
            using (SolidBrush glint = new SolidBrush(Color.FromArgb(140, 165, 210, 255)))
            {
                g.FillEllipse(glint, camX + 11f, camY + 10.5f, 5.5f, 4.5f);
            }
            using (SolidBrush glint2 = new SolidBrush(Color.FromArgb(95, 130, 170, 230)))
            {
                g.FillEllipse(glint2, camX + 21f, camY + 21f, 3.2f, 3.2f);
            }
        }

        return clean;
    }

    private static void DrawSoftEllipticalShadow(Graphics g, RectangleF rect, int maxAlpha)
    {
        using (GraphicsPath path = new GraphicsPath())
        {
            path.AddEllipse(rect);
            using (PathGradientBrush pgb = new PathGradientBrush(path))
            {
                pgb.CenterColor = Color.FromArgb(maxAlpha, 26, 14, 18);
                pgb.SurroundColors = new Color[] { Color.FromArgb(0, 26, 14, 18) };
                pgb.FocusScales = new PointF(0.55f, 0.25f);
                g.FillPath(pgb, path);
            }
        }
    }

    private static void DrawSideButton(Graphics g, float x, float y, float w, float h, bool isLeft)
    {
        RectangleF rect = new RectangleF(x, y, w, h);
        using (GraphicsPath bp = CreateRoundedRect(rect, 3.2f))
        {
            // 3D brushed titanium vertical gradient
            using (LinearGradientBrush body = new LinearGradientBrush(
                rect,
                Color.FromArgb(255, 232, 229, 224),
                Color.FromArgb(255, 138, 134, 128),
                90f))
            {
                ColorBlend cb = new ColorBlend();
                cb.Colors = new Color[] {
                    Color.FromArgb(255, 240, 237, 232),
                    Color.FromArgb(255, 196, 192, 186),
                    Color.FromArgb(255, 218, 215, 210),
                    Color.FromArgb(255, 142, 138, 132),
                    Color.FromArgb(255, 108, 104, 99)
                };
                cb.Positions = new float[] { 0.0f, 0.14f, 0.50f, 0.88f, 1.0f };
                body.InterpolationColors = cb;
                g.FillPath(body, bp);
            }

            // Horizontal depth highlight from outer edge
            using (LinearGradientBrush hShade = new LinearGradientBrush(
                rect,
                isLeft ? Color.FromArgb(95, 255, 255, 255) : Color.FromArgb(90, 40, 38, 36),
                isLeft ? Color.FromArgb(90, 40, 38, 36) : Color.FromArgb(95, 255, 255, 255),
                0f))
            {
                g.FillPath(hShade, bp);
            }

            using (Pen outline = new Pen(Color.FromArgb(140, 82, 79, 74), 1.0f))
            {
                g.DrawPath(outline, bp);
            }
        }
    }

    public static void RenderMockup(string screenshotPath, string outputPath)
    {
        // Native high-res Retina proportions matching iPhone 16 Pro (exact 19.5:9 screen = 900x1950)
        int screenW = 900;
        int screenH = 1950;
        int bezelT = 28;    // Ultra-thin iPhone 16 Pro obsidian bezel
        int frameT = 16;    // Brushed Natural/Silver Titanium outer chassis rim

        int glassW = screenW + bezelT * 2;     // 956
        int glassH = screenH + bezelT * 2;     // 2006
        int bodyW  = glassW + frameT * 2;      // 988
        int bodyH  = glassH + frameT * 2;      // 2038

        // Concentric Apple industrial corner radii
        float screenR = 104f;
        float glassR  = screenR + bezelT;      // 132
        float bodyR   = glassR + frameT;       // 148

        // Transparent canvas with clean breathing room for side buttons & soft translucent shadow
        int outW = 1140;
        int outH = 2200;
        float bodyX = (outW - bodyW) / 2f;     // 76
        float bodyY = 58f;

        float glassX = bodyX + frameT;
        float glassY = bodyY + frameT;
        float screenX = glassX + bezelT;
        float screenY = glassY + bezelT;

        using (Bitmap rawShot = new Bitmap(screenshotPath))
        using (Bitmap iosScreen = PrepareIosScreen(rawShot))
        using (Bitmap canvas = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
        using (Graphics g = Graphics.FromImage(canvas))
        {
            g.Clear(Color.Transparent);
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.CompositingQuality = CompositingQuality.HighQuality;

            // 1. Soft Translucent Ground Contact Shadow + Subtle Ambient Back Drop Shadow
            float floorY = bodyY + bodyH - 8f;
            DrawSoftEllipticalShadow(g, new RectangleF(bodyX + 20f, floorY - 6f, bodyW - 40f, 88f), 44);
            DrawSoftEllipticalShadow(g, new RectangleF(bodyX + 80f, floorY + 8f, bodyW - 160f, 44f), 78);
            DrawSoftEllipticalShadow(g, new RectangleF(bodyX + 140f, floorY + 14f, bodyW - 280f, 22f), 110);

            // Subtle ambient elevation shadow around the phone silhouette (works on white, cream, or dark)
            for (int s = 14; s >= 1; s--)
            {
                float spread = s * 2.1f;
                float yOff = s * 1.4f;
                int alpha = (int)Math.Round(7.0 * Math.Pow((15.0 - s) / 14.0, 1.5));
                RectangleF shRect = new RectangleF(
                    bodyX - spread * 0.4f,
                    bodyY + yOff,
                    bodyW + spread * 0.8f,
                    bodyH + spread * 0.6f
                );
                using (GraphicsPath shp = CreateRoundedRect(shRect, bodyR + spread * 0.2f))
                using (SolidBrush shb = new SolidBrush(Color.FromArgb(alpha, 28, 14, 18)))
                {
                    g.FillPath(shb, shp);
                }
            }

            // 2. Machined Titanium Side Hardware Buttons (authentic iPhone 16 Pro layout)
            // Left: Action Button, Volume Up, Volume Down
            DrawSideButton(g, bodyX - 6.5f, bodyY + 345f, 9f, 76f, true);
            DrawSideButton(g, bodyX - 6.5f, bodyY + 475f, 9f, 138f, true);
            DrawSideButton(g, bodyX - 6.5f, bodyY + 648f, 9f, 138f, true);
            // Right: Side Power Button + subtle lower Camera Control recess
            DrawSideButton(g, bodyX + bodyW - 2.5f, bodyY + 515f, 9f, 210f, false);

            // 3. Outer Brushed Natural/Silver Titanium Chassis Body
            RectangleF bodyRect = new RectangleF(bodyX, bodyY, bodyW, bodyH);
            using (GraphicsPath bodyPath = CreateRoundedRect(bodyRect, bodyR))
            {
                // Primary studio-lit titanium metallic sweep
                using (LinearGradientBrush metalBg = new LinearGradientBrush(
                    bodyRect,
                    Color.FromArgb(255, 238, 235, 230),
                    Color.FromArgb(255, 152, 148, 142),
                    36f))
                {
                    ColorBlend cb = new ColorBlend();
                    cb.Colors = new Color[] {
                        Color.FromArgb(255, 244, 241, 236),  // Top-left bright specular titanium
                        Color.FromArgb(255, 198, 194, 188),  // Warm brushed natural titanium
                        Color.FromArgb(255, 230, 226, 220),  // Diagonal softbox reflection
                        Color.FromArgb(255, 156, 152, 146),  // Shaded titanium band
                        Color.FromArgb(255, 212, 208, 202),  // Subtle lower bounce highlight
                        Color.FromArgb(255, 168, 164, 158)   // Bottom-right titanium
                    };
                    cb.Positions = new float[] { 0.0f, 0.22f, 0.44f, 0.68f, 0.86f, 1.0f };
                    metalBg.InterpolationColors = cb;
                    g.FillPath(metalBg, bodyPath);
                }

                // 4 Subtle Real iPhone 16 Pro Antenna Break Lines on the Titanium Rails
                GraphicsState stAnt = g.Save();
                g.SetClip(bodyPath);
                using (SolidBrush antBrush = new SolidBrush(Color.FromArgb(135, 118, 114, 108)))
                {
                    // Left rail upper & lower antenna lines
                    g.FillRectangle(antBrush, bodyX, bodyY + 188f, frameT + 2f, 11f);
                    g.FillRectangle(antBrush, bodyX, bodyY + bodyH - 200f, frameT + 2f, 11f);
                    // Right rail upper & lower antenna lines
                    g.FillRectangle(antBrush, bodyX + bodyW - frameT - 2f, bodyY + 188f, frameT + 2f, 11f);
                    g.FillRectangle(antBrush, bodyX + bodyW - frameT - 2f, bodyY + bodyH - 200f, frameT + 2f, 11f);
                    // Top rail subtle antenna break
                    g.FillRectangle(antBrush, bodyX + bodyW - 210f, bodyY, 11f, frameT + 2f);
                }
                g.Restore(stAnt);

                // Crisp Outer Metallic Specular Highlight & Subtle Outer Edge Definition
                using (Pen outerDark = new Pen(Color.FromArgb(165, 104, 100, 95), 2.2f))
                {
                    g.DrawPath(outerDark, bodyPath);
                }
                RectangleF highlightInset = RectangleF.Inflate(bodyRect, -3.0f, -3.0f);
                using (GraphicsPath hiPath = CreateRoundedRect(highlightInset, bodyR - 3.0f))
                using (LinearGradientBrush hiBrush = new LinearGradientBrush(
                    highlightInset,
                    Color.FromArgb(215, 255, 255, 255),
                    Color.FromArgb(65, 255, 255, 255),
                    42f))
                using (Pen hiPen = new Pen(hiBrush, 2.4f))
                {
                    g.DrawPath(hiPen, hiPath);
                }
            }

            // 4. Recessed Inner Chamfer Groove + Obsidian Ceramic Shield Black Glass Bezel
            RectangleF grooveRect = new RectangleF(glassX - 2.5f, glassY - 2.5f, glassW + 5f, glassH + 5f);
            using (GraphicsPath groovePath = CreateRoundedRect(grooveRect, glassR + 2.5f))
            using (SolidBrush grooveBrush = new SolidBrush(Color.FromArgb(255, 42, 40, 39)))
            {
                g.FillPath(grooveBrush, groovePath);
            }

            RectangleF glassRect = new RectangleF(glassX, glassY, glassW, glassH);
            using (GraphicsPath glassPath = CreateRoundedRect(glassRect, glassR))
            {
                using (LinearGradientBrush glassBg = new LinearGradientBrush(
                    glassRect,
                    Color.FromArgb(255, 22, 22, 26),
                    Color.FromArgb(255, 5, 5, 7),
                    40f))
                {
                    g.FillPath(glassBg, glassPath);
                }

                // Subtle 2.5D curved glass edge sheen
                RectangleF glassRimRect = RectangleF.Inflate(glassRect, -1.5f, -1.5f);
                using (GraphicsPath grPath = CreateRoundedRect(glassRimRect, glassR - 1.5f))
                using (LinearGradientBrush grBrush = new LinearGradientBrush(
                    glassRimRect,
                    Color.FromArgb(72, 255, 255, 255),
                    Color.FromArgb(18, 255, 255, 255),
                    45f))
                using (Pen grPen = new Pen(grBrush, 1.8f))
                {
                    g.DrawPath(grPen, grPath);
                }
            }

            // Subtle Earpiece Speaker Micro-Slit centered in the top black bezel
            float spkW = 104f;
            float spkH = 5.5f;
            float spkX = (outW - spkW) / 2f;
            float spkY = glassY + 9.5f;
            using (GraphicsPath spkPath = CreateRoundedRect(new RectangleF(spkX, spkY, spkW, spkH), 2.75f))
            using (SolidBrush spkFill = new SolidBrush(Color.FromArgb(255, 32, 32, 36)))
            using (Pen spkRim = new Pen(Color.FromArgb(55, 255, 255, 255), 0.8f))
            {
                g.FillPath(spkFill, spkPath);
                g.DrawPath(spkRim, spkPath);
            }

            // 5. Composite 100% Untouched App Screenshot inside Concentric Rounded Display
            RectangleF screenRect = new RectangleF(screenX, screenY, screenW, screenH);
            using (GraphicsPath screenClip = CreateRoundedRect(screenRect, screenR))
            {
                GraphicsState stScreen = g.Save();
                g.SetClip(screenClip);

                g.DrawImage(iosScreen, screenRect, new RectangleF(0, 0, iosScreen.Width, iosScreen.Height), GraphicsUnit.Pixel);

                // Smooth, soft Ceramic Shield ambient glass sheen (zero hard polygon edge lines)
                using (LinearGradientBrush softGlass = new LinearGradientBrush(
                    new PointF(screenX + screenW, screenY),
                    new PointF(screenX + screenW * 0.15f, screenY + screenH * 0.45f),
                    Color.FromArgb(12, 255, 255, 255),
                    Color.FromArgb(0, 255, 255, 255)))
                {
                    g.FillRectangle(softGlass, screenRect);
                }

                g.Restore(stScreen);

                // Crisp 1.5px inner obsidian glass seal along display perimeter
                using (Pen seal = new Pen(Color.FromArgb(190, 6, 6, 8), 1.6f))
                {
                    g.DrawPath(seal, screenClip);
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
    @{ Input = "Screenshot_20261209_213753.jpg.jpeg"; Output = "mockup-mobile-beranda.png" },
    @{ Input = "Screenshot_20261209_213800.jpg.jpeg"; Output = "mockup-mobile-tabungan.png" },
    @{ Input = "Screenshot_20261209_213805.jpg.jpeg"; Output = "mockup-mobile-anggaran.png" },
    @{ Input = "Screenshot_20261209_213815.jpg.jpeg"; Output = "mockup-mobile-todo.png" },
    @{ Input = "Screenshot_20261209_213822.jpg.jpeg"; Output = "mockup-mobile-milestone.png" },
    @{ Input = "Screenshot_20261209_213832.jpg.jpeg"; Output = "mockup-mobile-profil.png" },
    @{ Input = "Screenshot_20261209_213835.jpg.jpeg"; Output = "mockup-mobile-tema.png" },
    @{ Input = "Screenshot_20261209_213842.jpg.jpeg"; Output = "mockup-mobile-daftar-tamu.png" },
    @{ Input = "Screenshot_20261209_213846.jpg.jpeg"; Output = "mockup-mobile-vendor-hub.png" },
    @{ Input = "Screenshot_20261209_213857.jpg.jpeg"; Output = "mockup-mobile-catat-setoran.png" },
    @{ Input = "Screenshot_20261209_213909.jpg.jpeg"; Output = "mockup-mobile-cicilan-vendor.png" },
    @{ Input = "Screenshot_20261210_194812.jpg.jpeg"; Output = "mockup-mobile-notifikasi.png" },
    @{ Input = "Screenshot_20261210_194836.jpg.jpeg"; Output = "mockup-mobile-katalog-seserahan.png" },
    @{ Input = "Screenshot_20261210_194858.jpg.jpeg"; Output = "mockup-mobile-task-seserahan.png" },
    @{ Input = "Screenshot_20261210_194915.jpg.jpeg"; Output = "mockup-mobile-tim.png" },
    @{ Input = "Screenshot_20261210_194927.jpg.jpeg"; Output = "mockup-mobile-template-wa.png" },
    @{ Input = "Screenshot_20261210_194944.jpg.jpeg"; Output = "mockup-mobile-master-plan.png" }
)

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
    [IPhoneMockupCompositor]::RenderMockup($inFile, $outFile)
    $sizeKB = [math]::Round((Get-Item $outFile).Length / 1KB, 1)
    Write-Output "Generated transparent iPhone PNG: $($job.Output) (${sizeKB} KB)"
}
