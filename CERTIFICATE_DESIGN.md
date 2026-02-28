# Premium Certificate Design - DOT SPPU

## 🎨 Design Features

### Visual Elements:
✅ **Triple Border System**
- Outer: Navy blue (4px)
- Middle: Teal green (1.5px)
- Inner: Gold accent (0.5px)

✅ **Corner Decorations**
- Gold-framed squares at all 4 corners
- Diagonal cross patterns inside
- Professional geometric design

✅ **Logo Placement**
- SPPU Logo: Top-left corner (90x90px)
- DOT Logo: Top-right corner (90x90px)
- Circular placeholders if logos not found

✅ **Typography Hierarchy**
- Title: 56pt Helvetica Bold (Navy)
- Subtitle: 24pt Times Roman (Teal)
- Name: 36pt Times Roman Bold (Navy)
- Body: 14-15pt Times Roman

✅ **Premium Elements**
- Shadow effects on badges and boxes
- Gold decorative underline for names
- Name background highlight
- Event badge with navy background and gold border
- Boxed credential ID with accent bar
- Framed QR code with double border

### Color Palette:
- **Navy Blue**: #2A4A73 (Primary)
- **Teal Green**: #4FB09E (Accent)
- **Dark Green**: #17493E (Secondary)
- **Gold**: #D9A621 (Highlights)

## 📁 Logo Setup

### To Add Real Logos:

1. **Save logo files in `public` folder:**
   ```
   public/dot-logo.png    (DOT colorful hexagon logo)
   public/sppu-logo.png   (SPPU university emblem)
   ```

2. **Logo Specifications:**
   - Format: PNG with transparent background
   - Size: 200x200 pixels minimum
   - Resolution: 300 DPI for print quality
   - File size: < 500KB recommended

3. **Automatic Detection:**
   - System automatically checks for logo files
   - Uses real logos if found
   - Shows placeholders if not found
   - No code changes needed

### Current Status:
- ⏳ Placeholders shown (circular badges with text)
- ✅ Ready to accept real logos
- ✅ Positions reserved and optimized

## 🎯 Certificate Layout

```
┌─────────────────────────────────────────────────────────┐
│ [SPPU]                                          [DOT]   │
│                                                         │
│              CERTIFICATE                                │
│         ═══════════════════                             │
│         OF APPRECIATION                                 │
│                                                         │
│         ┌─────────────────┐                             │
│         │ NEXUX TANTRA... │                             │
│         └─────────────────┘                             │
│                                                         │
│   THIS CERTIFICATE IS PROUDLY PRESENTED TO:             │
│                                                         │
│         ═══ RECIPIENT NAME ═══                          │
│                                                         │
│      Who has secured the First Prize                    │
│         in the NEXUX TANTRA 2K26                        │
│   organized by the Department of Technology,            │
│     Savitribai Phule Pune University, Pune.             │
│                                                         │
│              Date: 28 February 2026                     │
│                                                         │
│                                                         │
│              ─────────────────                          │
│           DR. ADITYA ABHYANKAR                          │
│           HEAD OF DEPARTMENT                            │
│                                                         │
│ ┌─────────────────┐                    ┌──────┐        │
│ │ Credential ID:  │                    │  QR  │        │
│ │ DOT-SPPU-...    │                    │ CODE │        │
│ └─────────────────┘                    └──────┘        │
└─────────────────────────────────────────────────────────┘
```

## ✨ Premium Features

### 1. **Credential ID Box**
- Shadow effect
- Teal border
- Gold accent bar on left
- Two-line format (label + ID)
- Professional monospace font

### 2. **QR Code Frame**
- Triple border (white, navy, gold)
- Shadow effect
- Navy-colored QR code
- "Scan to Verify" label
- Professional presentation

### 3. **Event Badge**
- Navy background
- Gold border
- Shadow effect
- White text
- Centered positioning

### 4. **Name Styling**
- Background highlight (cream)
- Double underline (gold + green)
- Large, bold typography
- Centered alignment
- Premium appearance

### 5. **Signature Section**
- Decorative line with gold dots
- HOD name in navy
- Title in gray
- Professional spacing

## 🖨️ Print Specifications

- **Size**: A4 Landscape (842 x 595 points)
- **Resolution**: 300 DPI equivalent
- **Color Mode**: RGB (converts to CMYK for print)
- **Format**: PDF (print-ready)
- **Margins**: 25pt all sides
- **Safe Area**: 40pt from edges

## 📱 Digital Specifications

- **File Size**: ~50-100KB per certificate
- **Compatibility**: All PDF readers
- **Security**: Embedded QR code
- **Verification**: Unique credential ID
- **Sharing**: LinkedIn, email, web

## 🎨 Design Principles

1. **Balance**: Symmetrical layout
2. **Hierarchy**: Clear visual flow
3. **Contrast**: Navy, teal, gold palette
4. **Whitespace**: Proper breathing room
5. **Professionalism**: Institutional branding
6. **Elegance**: Premium decorative elements
7. **Readability**: Clear typography
8. **Verification**: Prominent QR code

## 🔄 Customization Options

### Easy to Modify:
- Event name (auto-adjusts badge width)
- Recipient name (auto-centers)
- Grade/achievement
- Issue date
- HOD name and title

### Fixed Elements:
- Border design
- Logo positions
- Color scheme
- Layout structure
- Typography hierarchy

## 📊 Comparison

### Old Design:
- Simple borders
- Basic layout
- Limited decoration
- Text-only logos

### New Premium Design:
- ✅ Triple border system
- ✅ Corner decorations
- ✅ Shadow effects
- ✅ Real logo support
- ✅ Premium typography
- ✅ Gold accents
- ✅ Professional framing
- ✅ Enhanced QR code
- ✅ Boxed credential ID
- ✅ Event badge styling

## 🚀 Next Steps

1. **Add Real Logos:**
   - Save `dot-logo.png` in `public` folder
   - Save `sppu-logo.png` in `public` folder
   - Restart server
   - Generate new certificate

2. **Test Certificate:**
   - Go to dashboard
   - Create test certificate
   - Download and review
   - Check print quality

3. **Customize (Optional):**
   - Adjust colors in `lib/certificate.ts`
   - Modify layout spacing
   - Change typography
   - Update HOD name

## 📞 Support

For design modifications:
- Edit `lib/certificate.ts`
- Adjust RGB values for colors
- Modify positioning coordinates
- Change font sizes
- Update text content

The certificate is now production-ready with premium design! 🎊
