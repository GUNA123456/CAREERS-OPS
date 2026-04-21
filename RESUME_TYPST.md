# DevOps Resume - Typst Version

This is a professional DevOps engineer resume based on the [resume.typ](https://github.com/wusyong/resume.typ) template, customized for your career profile.

## Features

- Clean, professional layout optimized for ATS (Applicant Tracking Systems)
- Typst-based template for easy customization
- Supports multiple sections: Brief, Experience, Skills, Projects, Education, Certifications, and Achievements
- Responsive contact information with icons
- Easy-to-update structured format

## Files Included

- `resume.typ` - Template definition with layout and styling
- `main.typ` - Your resume content (customizable)
- `.svg` files - Icons for contact information

## How to Build

### Option 1: Using Typst Web (Easiest)

1. Go to [typst.app](https://typst.app)
2. Create a new project or upload the files
3. Copy the content from `resume.typ` and `main.typ`
4. The PDF will be generated automatically

### Option 2: Using Typst CLI (Local)

1. Install Typst: `brew install typst` (on macOS)
2. Navigate to this directory
3. Run: `typst compile main.typ`
4. This generates `main.pdf` - your compiled resume

### Option 3: Using Docker

```bash
docker run --rm -v $(pwd):/workspace typst/typst typst compile /workspace/main.typ
```

## Customization

Edit `main.typ` to update:

- **Brief**: Your professional summary
- **Work Experience**: Jobs, internships, and roles (add/remove `#exp()` blocks)
- **Technical Skills**: Update skill categories and tools
- **Projects**: Portfolio projects with descriptions
- **Education**: Degrees and certifications
- **Achievements**: Additional accomplishments

### Adding New Experience

```typst
#exp(
  "Company Name",
  "Job Title",
  "Location",
  "Start – End",
  [
    - Bullet point 1
    - Bullet point 2
  ]
)
```

## Next Steps

1. Build the resume locally or via Typst web
2. Download the PDF
3. Use it for applications and job submissions
4. Keep `main.typ` updated as you gain new experience

---

For more information on Typst, visit [typst.app](https://typst.app)
