const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const yearTarget = document.querySelector("#year");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

const TOOL_INDEX = [
  ["Merge PDF", "tools/pdf/merge-pdf.html", "PDF"],
  ["Split PDF", "tools/pdf/split-pdf.html", "PDF"],
  ["Edit PDF", "tools/pdf/edit-pdf.html", "PDF"],
  ["Convert PDF", "tools/pdf/convert-pdf.html", "PDF"],
  ["Compress PDF", "tools/pdf/compress-pdf.html", "PDF"],
  ["PDF to Image", "tools/pdf/pdf-to-image.html", "PDF"],
  ["Digital Signature PDF", "tools/pdf/digital-signature-pdf.html", "PDF"],
  ["Watermark PDF", "tools/pdf/watermark-pdf.html", "PDF"],
  ["Rotate PDF", "tools/pdf/rotate-pdf.html", "PDF"],
  ["PDF Redactor", "tools/pdf/pdf-redactor.html", "PDF"],
  ["Smart PDF Editor", "tools/pdf/smart-pdf-editor.html", "PDF"],
  ["Lock PDF", "tools/pdf/lock-pdf.html", "PDF"],
  ["Compress Image", "tools/image/compress-image.html", "Image"],
  ["Convert Image", "tools/image/convert-image.html", "Image"],
  ["Resize Image", "tools/image/resize-image.html", "Image"],
  ["Crop Image", "tools/image/crop-image.html", "Image"],
  ["Word Counter", "tools/text/word-counter.html", "Text"],
  ["Remove Spaces", "tools/text/remove-spaces.html", "Text"],
  ["Case Converter", "tools/text/case-converter.html", "Text"],
  ["Text Sorter", "tools/text/text-sorter.html", "Text"],
  ["JPG to PNG", "tools/converter/jpg-to-png.html", "Converter"],
  ["PNG to JPG", "tools/converter/png-to-jpg.html", "Converter"],
  ["PDF to Word", "tools/converter/pdf-to-word.html", "Converter"],
  ["Word to PDF", "tools/converter/word-to-pdf.html", "Converter"],
  ["BMI Calculator", "tools/calculator/bmi.html", "Calculator"],
  ["Discount Calculator", "tools/calculator/discount.html", "Calculator"],
  ["Percentage Calculator", "tools/calculator/percentage.html", "Calculator"],
  ["QR Generator", "tools/utility/qr-generator.html", "Utility"],
  ["QR Code Scanner", "tools/utility/qr-scanner.html", "Utility"],
  ["Password Generator", "tools/utility/password-generator.html", "Utility"],
  ["Color Picker", "tools/utility/color-picker.html", "Utility"],
  ["Favicon Generator", "tools/utility/favicon-generator.html", "Utility"],
].map(([title, href, category]) => ({ title, href, category }));

const globalSearchInput = document.querySelector("#global-search-input");
const globalSearchResults = document.querySelector("#global-search-results");

if (globalSearchInput && globalSearchResults) {
  const renderResults = (query) => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) {
      globalSearchResults.innerHTML = '<p class="small-note">Ketik nama tool untuk melihat hasil pencarian cepat.</p>';
      return;
    }
    const results = TOOL_INDEX.filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(keyword)).slice(0, 12);
    globalSearchResults.innerHTML = results.length
      ? results.map((item) => `<a class="search-result-item" href="${item.href}"><strong>${item.title}</strong><span>${item.category}</span></a>`).join("")
      : '<p class="small-note">Tidak ada tool yang cocok dengan kata kunci tersebut.</p>';
  };
  globalSearchInput.addEventListener("input", (event) => renderResults(event.target.value));
}

document.querySelectorAll('input[data-filter-target]').forEach((input) => {
  input.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    const targetSelector = event.target.dataset.filterTarget;
    document.querySelectorAll(targetSelector).forEach((card) => {
      const text = card.textContent.toLowerCase();
      card.style.display = !query || text.includes(query) ? "" : "none";
    });
  });
});
