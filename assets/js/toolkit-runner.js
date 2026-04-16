(function () {
  const toolId = window.location.pathname.split("/").pop().replace(".html", "");
  const appRoot = document.querySelector("#tool-app");
  if (!appRoot) return;

  const LIBRARIES = {
    pdfLib: { global: "PDFLib", url: "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js" },
    jszip: { global: "JSZip", url: "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js" },
    jspdf: { global: "jspdf", url: "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" },
    jsqr: { global: "jsQR", url: "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js" },
    pdfjs: {
      global: "pdfjsLib",
      url: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      afterLoad() {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      },
    },
    mammoth: { global: "mammoth", url: "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js" },
    html2pdf: { global: "html2pdf", url: "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js" },
    qrcode: { global: "QRCode", url: "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" },
  };

  const TOOLS = {
    "merge-pdf": meta("Merge PDF", "PDF", "Gabungkan beberapa PDF menjadi satu file final yang rapi.", ["Unggah beberapa file PDF", "Susun otomatis berdasarkan urutan file", "Unduh hasil gabungan dalam satu klik"], renderMergePdf),
    "split-pdf": meta("Split PDF", "PDF", "Pisahkan halaman PDF berdasarkan halaman tertentu atau rentang halaman.", ["Masukkan format seperti 1,3-5,8", "Hasil dipaketkan ke ZIP", "Cocok untuk ekstraksi halaman penting"], renderSplitPdf),
    "edit-pdf": meta("Edit PDF", "PDF", "Tambahkan watermark teks ke setiap halaman PDF langsung dari browser.", ["Atur teks watermark", "Kontrol ukuran, warna, dan opacity", "Unduh file PDF hasil edit"], renderEditPdf),
    "convert-pdf": meta("Convert PDF", "PDF", "Ekstrak isi teks dari PDF lalu simpan sebagai TXT yang bersih.", ["Ambil teks per halaman", "Preview hasil ekstraksi", "Unduh sebagai file teks"], renderConvertPdf),
    "compress-pdf": meta("Compress PDF", "PDF", "Optimalkan struktur PDF agar ukuran file bisa lebih ringan.", ["Resave dokumen dengan object streams", "Bandingkan ukuran awal dan hasil", "Unduh versi teroptimasi"], renderCompressPdf),
    "pdf-to-image": meta("PDF to Image", "PDF", "Ubah setiap halaman PDF menjadi gambar PNG atau JPEG.", ["Pilih format output", "Atur skala render", "Unduh semua halaman dalam ZIP"], renderPdfToImage),
    "digital-signature-pdf": meta("Digital Signature PDF", "PDF", "Tambahkan tanda tangan digital lewat gambar, ketikan, atau canvas draw lalu tempatkan langsung di halaman PDF.", ["Draw signature", "Tanda tangan dari foto", "Bisa dipindah dan diubah ukurannya"], renderDigitalSignaturePdf),
    "watermark-pdf": meta("Watermark PDF", "PDF", "Tambahkan watermark teks atau gambar ke seluruh halaman PDF dengan ukuran, warna, dan posisi yang fleksibel.", ["Mode teks dan gambar", "Preview langsung di editor", "Atur warna, opacity, ukuran, dan rotasi"], renderWatermarkPdf),
    "rotate-pdf": meta("Rotate PDF", "PDF", "Putar seluruh PDF atau halaman tertentu lalu simpan ulang dengan orientasi yang pas.", ["Rotasi 90, 180, 270 derajat", "Pilih semua halaman atau rentang tertentu", "Preview cepat sebelum simpan"], renderRotatePdf),
    "pdf-redactor": meta("PDF Redactor", "PDF", "Sensor area penting pada PDF dengan efek hitam, putih, blur, atau glitch.", ["Tambahkan area sensor per halaman", "Bisa drag dan resize", "Simpan hasil sensor langsung ke PDF"], renderPdfRedactor),
    "smart-pdf-editor": meta("Smart PDF Editor", "PDF", "Mini editor PDF untuk tambah teks, gambar, tanda tangan, coretan, dan elemen drag-and-drop.", ["Add text", "Add image", "Draw dan signature", "Live preview sebelum simpan"], renderSmartPdfEditor),
    "lock-pdf": meta("Lock / Unlock PDF", "PDF", "Lindungi PDF dengan password atau buka PDF yang terkunci untuk membuat salinan baru.", ["Mode lock dan unlock", "Progress proses terlihat", "Cocok untuk PDF berbagi dokumen"], renderLockPdf),
    "compress-image": meta("Compress Image", "Image", "Kecilkan ukuran gambar sambil tetap menjaga hasil yang enak dilihat.", ["Atur kualitas kompresi", "Preview sebelum dan sesudah", "Unduh hasil gambar baru"], renderCompressImage),
    "convert-image": meta("Convert Image", "Image", "Konversi gambar ke PNG, JPEG, atau WEBP dari browser.", ["Dukungan format umum", "Preview output instan", "Unduh satu file hasil konversi"], renderConvertImage),
    "resize-image": meta("Resize Image", "Image", "Ubah dimensi gambar dengan kontrol rasio yang praktis.", ["Atur lebar dan tinggi", "Pertahankan rasio otomatis", "Preview hasil resize"], renderResizeImage),
    "crop-image": meta("Crop Image", "Image", "Potong gambar menggunakan koordinat dan ukuran yang presisi.", ["Atur X, Y, lebar, dan tinggi", "Preview hasil crop", "Unduh gambar akhir"], renderCropImage),
    "word-counter": meta("Word Counter", "Text", "Analisis teks cepat untuk jumlah kata, karakter, baris, dan estimasi baca.", ["Hitung realtime", "Tampilkan statistik penting", "Cocok untuk artikel, caption, dan draft"], renderWordCounter),
    "remove-spaces": meta("Remove Spaces", "Text", "Rapikan spasi berlebih, trim baris, dan bersihkan teks kotor.", ["Collapse multiple spaces", "Hapus baris kosong", "Salin hasil bersih"], renderRemoveSpaces),
    "case-converter": meta("Case Converter", "Text", "Ubah gaya huruf ke uppercase, lowercase, title, snake, camel, dan lainnya.", ["Beberapa mode konversi", "Preview instan", "Salin hasil cepat"], renderCaseConverter),
    "text-sorter": meta("Text Sorter", "Text", "Urutkan daftar teks, hapus duplikat, atau acak susunan dalam satu klik.", ["Sort A-Z atau Z-A", "Randomize list", "Remove duplicate lines"], renderTextSorter),
    "jpg-to-png": meta("JPG to PNG", "Converter", "Ubah JPG ke PNG dengan output yang lebih bersih.", ["Upload JPG", "Preview hasil", "Unduh PNG"], renderJpgToPng),
    "png-to-jpg": meta("PNG to JPG", "Converter", "Ubah PNG ke JPG dengan kontrol warna latar belakang.", ["Pilih background untuk area transparan", "Atur kualitas", "Unduh JPG"], renderPngToJpg),
    "pdf-to-word": meta("PDF to Word", "Converter", "Ekstrak teks PDF lalu simpan sebagai file DOC yang mudah dibuka.", ["Preview isi teks", "Unduh file .doc", "Praktis untuk teks non-kompleks"], renderPdfToWord),
    "word-to-pdf": meta("Word to PDF", "Converter", "Konversi DOCX atau TXT ke PDF langsung dari browser.", ["Dukungan DOCX melalui preview HTML", "Ekspor PDF", "Tetap simpel untuk dokumen umum"], renderWordToPdf),
    bmi: meta("BMI Calculator", "Calculator", "Hitung indeks massa tubuh dan kategorinya dalam hitungan detik.", ["Input tinggi dan berat", "Kategori otomatis", "Ringkasan status"], renderBmi),
    discount: meta("Discount Calculator", "Calculator", "Hitung harga setelah diskon dan pajak tanpa ribet.", ["Harga awal, diskon, pajak", "Lihat penghematan", "Angka final otomatis"], renderDiscount),
    percentage: meta("Percentage Calculator", "Calculator", "Selesaikan beberapa tipe hitung persen dari satu halaman.", ["X persen dari Y", "Berapa persen perubahan", "Selisih naik turun"], renderPercentage),
    "qr-generator": meta("QR Generator", "Utility", "Buat QR code dari teks, link, atau informasi singkat lalu unduh.", ["Atur ukuran dan warna", "Preview QR instan", "Unduh PNG"], renderQrGenerator),
    "qr-scanner": meta("QR Code Scanner", "Utility", "Unggah gambar QR lalu scan otomatis untuk menampilkan link atau pesan yang tersimpan.", ["Auto scan saat gambar diunggah", "Menangkap pesan teks dan URL", "Preview gambar sebelum dibaca"], renderQrScanner),
    "password-generator": meta("Password Generator", "Utility", "Hasilkan password acak yang kuat dan mudah disalin.", ["Atur panjang", "Pilih karakter", "Indikator kekuatan"], renderPasswordGenerator),
    "color-picker": meta("Color Picker", "Utility", "Pilih warna, tangkap warna layar, dan dapatkan variasi palette otomatis.", ["HEX, RGB, HSL", "Dukungan eyedropper jika tersedia", "Palette turunan otomatis"], renderColorPicker),
    "favicon-generator": meta("Favicon Generator", "Utility", "Ubah gambar menjadi favicon ICO lengkap dengan beberapa ukuran PNG siap pakai.", ["Ekspor ICO", "Paket PNG multi-size", "Preview seluruh ukuran"], renderFaviconGenerator),
  };

  const config = TOOLS[toolId];
  if (!config) {
    appRoot.innerHTML = `<div class="tool-surface"><h2>Tool tidak ditemukan</h2><p>Halaman ini belum memiliki konfigurasi.</p></div>`;
    return;
  }

  document.title = `${config.title} | CoreChiperTools`;
  appRoot.innerHTML = `
    <section class="tool-hero">
      <div class="breadcrumbs">
        <a href="../../index.html">Beranda</a>
        <span>/</span>
        <a href="../../pages/${config.category.toLowerCase()}.html">${config.category}</a>
        <span>/</span>
        <span>${config.title}</span>
      </div>
      <p class="eyebrow">${config.category} Tool</p>
      <h1>${config.title}</h1>
      <p>${config.description}</p>
    </section>
    <section class="tool-layout">
      <div class="tool-surface"><div id="tool-workspace" class="tool-stack"></div></div>
      <aside class="tool-panel">
        <div class="tool-stack">
          <div class="result-card"><h3>Fungsi Utama</h3><ul class="tool-list">${config.highlights.map((item) => `<li>${item}</li>`).join("")}</ul></div>
          <div class="result-card"><h3>Navigasi</h3><div class="action-row"><a class="button button-secondary" href="../../pages/${config.category.toLowerCase()}.html">Kategori ${config.category}</a><a class="button secondary-button" href="../../index.html">Beranda</a></div></div>
          <div id="tool-status" class="tool-status">Siap digunakan. Unggah file atau isi data yang dibutuhkan.</div>
          <div id="tool-extra" class="tool-stack"></div>
        </div>
      </aside>
    </section>
  `;

  const ui = {
    workspace: document.querySelector("#tool-workspace"),
    status: document.querySelector("#tool-status"),
    extra: document.querySelector("#tool-extra"),
  };

  config.render(ui);
  enableAllDropzones();

  function meta(title, category, description, highlights, render) { return { title, category, description, highlights, render }; }
  function setStatus(message, type = "info") {
    ui.status.textContent = message;
    ui.status.className = `tool-status${type === "info" ? "" : ` ${type}`}`;
  }
  function html(strings, ...values) { return strings.reduce((acc, string, index) => acc + string + (values[index] ?? ""), ""); }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function ensureLibrary(name) {
    const lib = LIBRARIES[name];
    if (!lib) throw new Error(`Library ${name} tidak ditemukan.`);
    if (window[lib.global]) return window[lib.global];
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = lib.url;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Gagal memuat library ${name}. Pastikan koneksi internet browser tersedia.`));
      document.head.appendChild(script);
    });
    if (typeof lib.afterLoad === "function") lib.afterLoad();
    return window[lib.global];
  }
  function bytesLabel(value) {
    if (!Number.isFinite(value)) return "-";
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
    return `${(value / 1024 / 1024).toFixed(2)} MB`;
  }
  function formatNumber(value, digits = 2) { return Number(value).toLocaleString("id-ID", { maximumFractionDigits: digits }); }
  function escapeHtml(value) { return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"); }
  function readAsArrayBuffer(file) { return file.arrayBuffer(); }
  function readAsText(file) { return file.text(); }
  function fileChipList(files) {
    if (!files.length) return `<p class="small-note">Belum ada file dipilih.</p>`;
    return `<div class="file-list">${files.map((file) => `<div class="file-chip"><strong>${file.name}</strong><div>${bytesLabel(file.size)}</div></div>`).join("")}</div>`;
  }
  function inputFileTemplate(options = {}) {
    return html`
      <label class="tool-field full"><span class="tool-label">${options.label || "Pilih file"}</span><input class="tool-input" type="file" ${options.accept ? `accept="${options.accept}"` : ""} ${options.multiple ? "multiple" : ""} id="${options.id}"></label>
      <div id="${options.listId}" class="tool-dropzone" data-drop-input="${options.id}"><strong>File siap diproses</strong><p class="small-note">${options.note || "Unggah file dari perangkat Anda."}</p></div>
    `;
  }
  function enableAllDropzones() {
    document.querySelectorAll(".tool-dropzone[data-drop-input]").forEach((zone) => {
      if (zone.dataset.dropReady === "yes") return;
      const input = document.querySelector(`#${zone.dataset.dropInput}`);
      if (!input) return;
      zone.dataset.dropReady = "yes";
      zone.tabIndex = 0;
      zone.addEventListener("click", () => input.click());
      zone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          input.click();
        }
      });
      ["dragenter", "dragover"].forEach((name) => zone.addEventListener(name, (event) => {
        event.preventDefault();
        zone.classList.add("is-dragover");
      }));
      ["dragleave", "drop"].forEach((name) => zone.addEventListener(name, (event) => {
        event.preventDefault();
        zone.classList.remove("is-dragover");
      }));
      zone.addEventListener("drop", (event) => {
        const files = [...(event.dataTransfer?.files || [])];
        if (!files.length) return;
        const transfer = new DataTransfer();
        files.forEach((file) => transfer.items.add(file));
        input.files = transfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });
  }
  function canvasToBlob(canvas, type = "image/png", quality) { return new Promise((resolve) => canvas.toBlob(resolve, type, quality)); }
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }
  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = dataUrl;
    });
  }
  function parseRanges(input, maxPages) {
    const chunks = input.split(",").map((part) => part.trim()).filter(Boolean);
    if (!chunks.length) return [];
    const result = [];
    for (const chunk of chunks) {
      if (chunk.includes("-")) {
        const [startRaw, endRaw] = chunk.split("-");
        const start = Number(startRaw);
        const end = Number(endRaw);
        if (!start || !end || start > end || end > maxPages) throw new Error(`Rentang "${chunk}" tidak valid.`);
        result.push(Array.from({ length: end - start + 1 }, (_, index) => start + index));
      } else {
        const page = Number(chunk);
        if (!page || page > maxPages) throw new Error(`Halaman "${chunk}" tidak valid.`);
        result.push([page]);
      }
    }
    return result;
  }
  async function extractPdfText(file) {
    const pdfjsLib = await ensureLibrary("pdfjs");
    const buffer = await readAsArrayBuffer(file);
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages = [];
    for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
      const page = await pdf.getPage(pageIndex);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join(" ").replace(/\s+/g, " ").trim();
      pages.push(`Halaman ${pageIndex}\n${pageText}`);
    }
    return pages.join("\n\n");
  }
  async function extractPdfStructured(file) {
    const pdfjsLib = await ensureLibrary("pdfjs");
    const buffer = await readAsArrayBuffer(file);
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages = [];
    for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
      const page = await pdf.getPage(pageIndex);
      const viewport = page.getViewport({ scale: 1.25 });
      const content = await page.getTextContent();
      const lineMap = new Map();
      content.items.forEach((item) => {
        const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
        const x = tx[4];
        const y = tx[5];
        const fontSize = Math.max(10, Math.abs(tx[0] || item.height || 12));
        const key = Math.round(y / 8) * 8;
        if (!lineMap.has(key)) lineMap.set(key, []);
        lineMap.get(key).push({ text: item.str, x, y, fontSize });
      });
      const lines = [...lineMap.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([, values]) => values.sort((a, b) => a.x - b.x))
        .map((values) => {
          const text = values.map((part) => part.text).join(" ").replace(/\s+/g, " ").trim();
          const left = Math.min(...values.map((part) => part.x));
          const fontSize = values.reduce((sum, part) => sum + part.fontSize, 0) / values.length;
          return { text, left, fontSize };
        })
        .filter((line) => line.text);
      pages.push({ width: viewport.width, height: viewport.height, lines });
    }
    return pages;
  }
  async function renderPdfPages(file, scale, onPage) {
    const pdfjsLib = await ensureLibrary("pdfjs");
    const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) }).promise;
    for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
      const page = await pdf.getPage(pageIndex);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      await onPage(canvas, pageIndex, pdf.numPages);
    }
  }
  function showPreview(content) {
    const preview = document.querySelector("#tool-preview");
    if (!preview) return;
    preview.innerHTML = "";
    if (typeof content === "string") preview.innerHTML = content;
    else preview.appendChild(content);
  }
  function createExportStage(innerHtml, className = "document-export-sheet") {
    const stage = document.createElement("div");
    stage.className = className;
    stage.style.position = "absolute";
    stage.style.left = "0";
    stage.style.top = "0";
    stage.style.width = "794px";
    stage.style.background = "#ffffff";
    stage.style.padding = "32px 28px";
    stage.style.boxSizing = "border-box";
    stage.style.opacity = "0.01";
    stage.style.pointerEvents = "none";
    stage.style.zIndex = "0";
    stage.style.overflow = "hidden";
    stage.innerHTML = innerHtml;
    document.body.appendChild(stage);
    return stage;
  }
  async function extractWordDocument(file) {
    if (file.name.toLowerCase().endsWith(".docx")) {
      const mammoth = await ensureLibrary("mammoth");
      const [htmlResult, rawResult] = await Promise.all([
        mammoth.convertToHtml({ arrayBuffer: await readAsArrayBuffer(file) }),
        mammoth.extractRawText({ arrayBuffer: await readAsArrayBuffer(file) }),
      ]);
      return {
        html: htmlResult.value,
        text: rawResult.value || "",
        rich: true,
      };
    }
    const text = await readAsText(file);
    return {
      html: `<pre class="text-file-preview">${escapeHtml(text)}</pre>`,
      text,
      rich: false,
    };
  }
  async function exportTextDocumentToPdf(text, filename) {
    const { jsPDF } = (await ensureLibrary("jspdf")).jsPDF ? (await ensureLibrary("jspdf")) : window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginX = 14;
    const marginY = 16;
    const maxWidth = pageWidth - marginX * 2;
    const lineHeight = 6.4;
    let cursorY = marginY;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);

    const paragraphs = String(text)
      .replace(/\r/g, "")
      .split("\n")
      .map((line) => line.trimEnd());

    for (const paragraph of paragraphs) {
      const safeParagraph = paragraph || " ";
      const lines = pdf.splitTextToSize(safeParagraph, maxWidth);
      const blockHeight = Math.max(lineHeight, lines.length * lineHeight);
      if (cursorY + blockHeight > pageHeight - marginY) {
        pdf.addPage();
        cursorY = marginY;
      }
      pdf.text(lines, marginX, cursorY);
      cursorY += blockHeight;
      if (paragraph === "") cursorY += 1.5;
    }

    pdf.save(filename);
  }
  function createProgressCard(title = "Progress Proses") {
    const card = document.createElement("div");
    card.className = "result-card progress-card";
    card.innerHTML = `
      <h3>${title}</h3>
      <div class="progress-shell"><div class="progress-bar" style="width:0%"></div></div>
      <div class="progress-meta"><strong>0%</strong><span>Menunggu proses dimulai.</span></div>
    `;
    ui.extra.prepend(card);
    return {
      card,
      update(percent, message) {
        const value = Math.max(0, Math.min(100, Number(percent) || 0));
        card.querySelector(".progress-bar").style.width = `${value}%`;
        card.querySelector(".progress-meta strong").textContent = `${Math.round(value)}%`;
        card.querySelector(".progress-meta span").textContent = message;
      },
    };
  }
  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(",")[1] || "";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }
  async function blobToDataUrl(blob) {
    const buffer = await blob.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buffer);
    bytes.forEach((value) => { binary += String.fromCharCode(value); });
    return `data:${blob.type || "application/octet-stream"};base64,${btoa(binary)}`;
  }
  async function imageFileToDataUrl(file) {
    return blobToDataUrl(file);
  }
  function getImageDimensionsFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = dataUrl;
    });
  }
  function percentLabel(current, total) {
    if (!total) return 0;
    return (current / total) * 100;
  }
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }
  function safeRatio(value, total, fallback = 0) {
    if (!total) return fallback;
    return clamp(value / total, 0, 1);
  }
  function hexToRgbObject(hex) {
    const rgb = hexToRgb(hex);
    return { r: rgb.r / 255, g: rgb.g / 255, b: rgb.b / 255 };
  }
  function trimCanvasToContent(canvas, options = {}) {
    const context = canvas.getContext("2d");
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data, width, height } = imageData;
    const alphaThreshold = options.alphaThreshold ?? 16;
    const whiteThreshold = options.whiteThreshold ?? 248;
    const padding = options.padding ?? 12;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const offset = ((y * width) + x) * 4;
        const alpha = data[offset + 3];
        const red = data[offset];
        const green = data[offset + 1];
        const blue = data[offset + 2];
        const hasVisibleInk = alpha > alphaThreshold && (red < whiteThreshold || green < whiteThreshold || blue < whiteThreshold);
        if (!hasVisibleInk) continue;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
    if (maxX < minX || maxY < minY) return canvas;
    const trimmed = document.createElement("canvas");
    const cropX = Math.max(0, minX - padding);
    const cropY = Math.max(0, minY - padding);
    const cropWidth = Math.min(width - cropX, (maxX - minX) + 1 + (padding * 2));
    const cropHeight = Math.min(height - cropY, (maxY - minY) + 1 + (padding * 2));
    trimmed.width = Math.max(1, cropWidth);
    trimmed.height = Math.max(1, cropHeight);
    trimmed.getContext("2d").drawImage(canvas, cropX, cropY, cropWidth, cropHeight, 0, 0, trimmed.width, trimmed.height);
    return trimmed;
  }
  function canvasHasVisibleInk(canvas, options = {}) {
    const context = canvas.getContext("2d");
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = imageData;
    const alphaThreshold = options.alphaThreshold ?? 10;
    const whiteThreshold = options.whiteThreshold ?? 245;
    for (let offset = 0; offset < data.length; offset += 4) {
      const alpha = data[offset + 3];
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      if (alpha > alphaThreshold && (red < whiteThreshold || green < whiteThreshold || blue < whiteThreshold)) return true;
    }
    return false;
  }
  function createSignatureAssetFromCanvas(sourceCanvas, options = {}) {
    const trimmedCanvas = trimCanvasToContent(sourceCanvas, {
      padding: options.padding ?? 16,
      alphaThreshold: options.alphaThreshold ?? 10,
      whiteThreshold: options.whiteThreshold ?? 245,
    });
    return {
      dataUrl: trimmedCanvas.toDataURL("image/png"),
      width: trimmedCanvas.width,
      height: trimmedCanvas.height,
    };
  }
  async function createSignatureAssetFromDataUrl(dataUrl, options = {}) {
    const image = await loadImageFromDataUrl(dataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width || 1;
    canvas.height = image.naturalHeight || image.height || 1;
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return createSignatureAssetFromCanvas(canvas, options);
  }
  function makeSignatureAsset(text, options = {}) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const size = options.size || 52;
    canvas.width = 900;
    canvas.height = 240;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = options.color || "#182433";
    context.font = `italic ${size}px "Segoe Script", "Brush Script MT", cursive`;
    context.textBaseline = "middle";
    context.fillText(text, 32, canvas.height / 2);
    return createSignatureAssetFromCanvas(canvas, { padding: options.padding ?? 20, whiteThreshold: 250 });
  }
  function makeSignatureDataUrl(text, options = {}) {
    return makeSignatureAsset(text, options).dataUrl;
  }
  async function createIcoBlobFromPngBlobs(entries) {
    const headerSize = 6;
    const directorySize = 16 * entries.length;
    const blobs = await Promise.all(entries.map(async (entry) => ({
      size: entry.size,
      bytes: new Uint8Array(await entry.blob.arrayBuffer()),
    })));
    let offset = headerSize + directorySize;
    const totalSize = headerSize + directorySize + blobs.reduce((sum, item) => sum + item.bytes.length, 0);
    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);
    view.setUint16(0, 0, true);
    view.setUint16(2, 1, true);
    view.setUint16(4, blobs.length, true);
    blobs.forEach((entry, index) => {
      const dirOffset = 6 + (index * 16);
      const sizeByte = entry.size >= 256 ? 0 : entry.size;
      view.setUint8(dirOffset, sizeByte);
      view.setUint8(dirOffset + 1, sizeByte);
      view.setUint8(dirOffset + 2, 0);
      view.setUint8(dirOffset + 3, 0);
      view.setUint16(dirOffset + 4, 1, true);
      view.setUint16(dirOffset + 6, 32, true);
      view.setUint32(dirOffset + 8, entry.bytes.length, true);
      view.setUint32(dirOffset + 12, offset, true);
      new Uint8Array(buffer, offset, entry.bytes.length).set(entry.bytes);
      offset += entry.bytes.length;
    });
    return new Blob([buffer], { type: "image/x-icon" });
  }
  function createGenericFileShell(options) {
    return html`
      <div class="tool-form-grid">
        ${inputFileTemplate({ id: options.inputId, listId: options.listId, label: options.label, accept: options.accept, note: options.note, multiple: options.multiple })}
        ${options.fields || ""}
      </div>
      ${options.preview ? `<div class="tool-preview ${options.previewClass || ""}" id="${options.previewId || "tool-preview"}"><p class="small-note">${options.previewText || "Preview akan tampil di sini."}</p></div>` : ""}
      <div class="action-row">${options.actions || ""}</div>
    `;
  }
  function syncItemLegacyRatios(pageData, item) {
    const canvasWidth = pageData.canvas?.width || pageData.width || 1;
    const canvasHeight = pageData.canvas?.height || pageData.height || 1;
    item.xRatio = safeRatio(item.canvasX ?? 0, canvasWidth);
    item.yRatio = safeRatio(item.canvasY ?? 0, canvasHeight);
    item.widthRatio = safeRatio(item.canvasWidth ?? Math.max(40, canvasWidth * 0.18), canvasWidth, 0.18);
    item.heightRatio = safeRatio(item.canvasHeight ?? Math.max(24, canvasHeight * 0.08), canvasHeight, 0.08);
  }
  function syncItemPdfBox(pageData, item) {
    const canvasWidth = pageData.canvas?.width || pageData.width || 1;
    const canvasHeight = pageData.canvas?.height || pageData.height || 1;
    const pdfWidth = pageData.pdfWidth || canvasWidth;
    const pdfHeight = pageData.pdfHeight || canvasHeight;
    const source = getCanvasItemMetrics(pageData, item);
    const scaleX = pdfWidth / Math.max(canvasWidth, 1);
    const scaleY = pdfHeight / Math.max(canvasHeight, 1);
    item.pdfX = source.x * scaleX;
    item.pdfY = pdfHeight - ((source.y + source.itemHeight) * scaleY);
    item.pdfWidth = source.itemWidth * scaleX;
    item.pdfHeight = source.itemHeight * scaleY;
  }
  function getCanvasItemMetrics(pageData, item) {
    const canvasWidth = pageData.canvas?.width || pageData.width || 1;
    const canvasHeight = pageData.canvas?.height || pageData.height || 1;
    const itemWidth = clamp(item.canvasWidth ?? ((item.widthRatio ?? 0.18) * canvasWidth), 40, canvasWidth);
    const itemHeight = clamp(item.canvasHeight ?? ((item.heightRatio ?? 0.08) * canvasHeight), 24, canvasHeight);
    const x = clamp(item.canvasX ?? ((item.xRatio ?? 0.05) * canvasWidth), 0, Math.max(0, canvasWidth - itemWidth));
    const y = clamp(item.canvasY ?? ((item.yRatio ?? 0.08) * canvasHeight), 0, Math.max(0, canvasHeight - itemHeight));
    return { width: canvasWidth, height: canvasHeight, itemWidth, itemHeight, x, y };
  }
  function getDisplayMetrics(pageData, item) {
    const canvasMetrics = getCanvasItemMetrics(pageData, item);
    const width = pageData.displayWidth || pageData.width || 1;
    const height = pageData.displayHeight || pageData.height || 1;
    const scaleX = width / Math.max(canvasMetrics.width, 1);
    const scaleY = height / Math.max(canvasMetrics.height, 1);
    const itemWidth = canvasMetrics.itemWidth * scaleX;
    const itemHeight = canvasMetrics.itemHeight * scaleY;
    const x = canvasMetrics.x * scaleX;
    const y = canvasMetrics.y * scaleY;
    return { width, height, itemWidth, itemHeight, x, y };
  }
  function fitRect(frameWidth, frameHeight, assetWidth, assetHeight) {
    const safeAssetWidth = assetWidth || frameWidth || 1;
    const safeAssetHeight = assetHeight || frameHeight || 1;
    const frameRatio = frameWidth / frameHeight;
    const assetRatio = safeAssetWidth / safeAssetHeight;
    let drawWidth = frameWidth;
    let drawHeight = frameHeight;
    if (assetRatio > frameRatio) drawHeight = frameWidth / assetRatio;
    else drawWidth = frameHeight * assetRatio;
    return {
      width: drawWidth,
      height: drawHeight,
      x: (frameWidth - drawWidth) / 2,
      y: (frameHeight - drawHeight) / 2,
    };
  }

  function renderMergePdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "merge-files", listId: "merge-file-list", label: "Tambah file PDF ke antrian", accept: ".pdf,application/pdf", multiple: true, note: "Anda bisa menambahkan file sedikit demi sedikit, lalu atur urutannya sesuai kebutuhan." })}</div><div class="action-row"><button class="button button-primary" id="merge-run" type="button">Gabungkan PDF</button><button class="button secondary-button" id="merge-clear" type="button">Kosongkan Antrian</button></div>`;
    const input = document.querySelector("#merge-files");
    const list = document.querySelector("#merge-file-list");
    const queuedFiles = [];
    let draggedIndex = null;

    const buildMergeCard = (item, index) => `
      <div class="merge-card sortable-item" draggable="true" data-index="${index}">
        <div class="merge-badge">${bytesLabel(item.file.size)} - ${item.pages ?? "..."} halaman</div>
        <div class="merge-thumb-wrap">
          <div class="merge-thumb">${item.thumbnail ? `<img src="${item.thumbnail}" alt="${item.file.name}">` : `<span class="merge-thumb-placeholder">PDF</span>`}</div>
          <div class="merge-controls">
            <button class="merge-icon" type="button" data-action="up" data-index="${index}" ${index === 0 ? "disabled" : ""} title="Geser ke kiri">←</button>
            <button class="merge-icon" type="button" data-action="down" data-index="${index}" ${index === queuedFiles.length - 1 ? "disabled" : ""} title="Geser ke kanan">→</button>
            <button class="merge-icon danger" type="button" data-action="remove" data-index="${index}" title="Hapus file">×</button>
          </div>
        </div>
        <div class="merge-name" title="${item.file.name}">${item.file.name}</div>
      </div>
    `;

    const renderQueue = () => {
      if (!queuedFiles.length) {
        list.innerHTML = `<strong>File siap diproses</strong><p class="small-note">Belum ada file di antrian. Tambahkan PDF satu per satu atau sekaligus.</p>`;
        return;
      }
      list.innerHTML = `<strong>Antrian PDF</strong><p class="small-note">Atur posisi file sampai urutannya pas sebelum digabungkan.</p><div class="merge-board sortable-list">${queuedFiles.map((item, index) => buildMergeCard(item, index)).join("")}</div>`;
    };

    const moveItem = (fromIndex, toIndex) => {
      if (fromIndex === toIndex || toIndex < 0 || toIndex >= queuedFiles.length) return;
      const [moved] = queuedFiles.splice(fromIndex, 1);
      queuedFiles.splice(toIndex, 0, moved);
      renderQueue();
    };

    const enrichPdfItem = async (file) => {
      const pdfjsLib = await ensureLibrary("pdfjs");
      const task = pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) });
      const pdf = await task.promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 0.45 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: context, viewport }).promise;
      return {
        file,
        pages: pdf.numPages,
        thumbnail: canvas.toDataURL("image/png"),
      };
    };

    input.addEventListener("change", async () => {
      const newFiles = [...input.files];
      if (!newFiles.length) return;
      setStatus("Menyiapkan thumbnail PDF...");
      const enrichedFiles = [];
      for (const file of newFiles) {
        enrichedFiles.push(await enrichPdfItem(file));
      }
      queuedFiles.push(...enrichedFiles);
      input.value = "";
      renderQueue();
      setStatus(`${newFiles.length} file PDF ditambahkan ke antrian.`);
    });

    list.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) return;
      const index = Number(target.dataset.index);
      if (target.dataset.action === "remove") queuedFiles.splice(index, 1);
      if (target.dataset.action === "up") moveItem(index, index - 1);
      if (target.dataset.action === "down") moveItem(index, index + 1);
      renderQueue();
    });

    list.addEventListener("dragstart", (event) => {
      const item = event.target.closest(".sortable-item");
      if (!item) return;
      draggedIndex = Number(item.dataset.index);
      item.classList.add("dragging");
    });

    list.addEventListener("dragend", (event) => {
      const item = event.target.closest(".sortable-item");
      if (item) item.classList.remove("dragging");
      draggedIndex = null;
    });

    list.addEventListener("dragover", (event) => {
      event.preventDefault();
    });

    list.addEventListener("drop", (event) => {
      event.preventDefault();
      const item = event.target.closest(".sortable-item");
      if (!item || draggedIndex === null) return;
      moveItem(draggedIndex, Number(item.dataset.index));
      draggedIndex = null;
    });

    document.querySelector("#merge-clear").addEventListener("click", () => {
      queuedFiles.length = 0;
      renderQueue();
      setStatus("Antrian merge PDF dikosongkan.");
    });

    renderQueue();

    document.querySelector("#merge-run").addEventListener("click", async () => {
      const items = [...queuedFiles];
      if (items.length < 2) return setStatus("Tambahkan minimal dua file PDF ke antrian untuk digabung.", "warn");
      try {
        setStatus("Menggabungkan PDF...");
        const { PDFDocument } = await ensureLibrary("pdfLib");
        const merged = await PDFDocument.create();
        for (const item of items) {
          const src = await PDFDocument.load(await readAsArrayBuffer(item.file));
          const pages = await merged.copyPages(src, src.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        downloadBlob(new Blob([await merged.save()], { type: "application/pdf" }), "corechiper-merged.pdf");
        setStatus(`Berhasil menggabungkan ${items.length} file PDF.`);
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderSplitPdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "split-file", listId: "split-file-list", label: "Pilih file PDF", accept: ".pdf,application/pdf", note: "Masukkan PDF yang ingin dipisah." })}<label class="tool-field full"><span class="tool-label">Rentang halaman</span><input class="tool-input" id="split-ranges" type="text" placeholder="Contoh: 1,3-5,8"></label></div><div class="action-row"><button class="button button-primary" id="split-run" type="button">Pisahkan ke ZIP</button></div>`;
    const input = document.querySelector("#split-file");
    const list = document.querySelector("#split-file-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#split-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try {
        setStatus("Memisahkan halaman PDF...");
        const { PDFDocument } = await ensureLibrary("pdfLib");
        const JSZip = await ensureLibrary("jszip");
        const source = await PDFDocument.load(await readAsArrayBuffer(file));
        const ranges = parseRanges(document.querySelector("#split-ranges").value, source.getPageCount());
        if (!ranges.length) return setStatus("Masukkan minimal satu halaman atau rentang halaman.", "warn");
        const zip = new JSZip();
        for (let index = 0; index < ranges.length; index += 1) {
          const doc = await PDFDocument.create();
          const pages = await doc.copyPages(source, ranges[index].map((page) => page - 1));
          pages.forEach((page) => doc.addPage(page));
          zip.file(`split-${index + 1}.pdf`, await doc.save());
        }
        downloadBlob(await zip.generateAsync({ type: "blob" }), "corechiper-split-pdf.zip");
        setStatus(`Berhasil membuat ${ranges.length} file PDF terpisah.`);
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderEditPdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "edit-file", listId: "edit-file-list", label: "Pilih file PDF", accept: ".pdf,application/pdf", note: "Tambahkan watermark teks ke semua halaman." })}<label class="tool-field full"><span class="tool-label">Teks watermark</span><input class="tool-input" id="edit-text" type="text" value="CoreChiperTools"></label><label class="tool-field"><span class="tool-label">Ukuran font</span><input class="tool-input" id="edit-size" type="number" min="12" max="96" value="34"></label><label class="tool-field"><span class="tool-label">Opacity</span><input class="tool-input" id="edit-opacity" type="number" min="0.05" max="1" step="0.05" value="0.18"></label><label class="tool-field"><span class="tool-label">Warna</span><input class="tool-input" id="edit-color" type="color" value="#d3541e"></label></div><div class="action-row"><button class="button button-primary" id="edit-run" type="button">Terapkan Watermark</button></div>`;
    const input = document.querySelector("#edit-file");
    const list = document.querySelector("#edit-file-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#edit-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try {
        setStatus("Menambahkan watermark ke PDF...");
        const { PDFDocument, StandardFonts, rgb, degrees } = await ensureLibrary("pdfLib");
        const pdf = await PDFDocument.load(await readAsArrayBuffer(file));
        const font = await pdf.embedFont(StandardFonts.HelveticaBold);
        const watermark = document.querySelector("#edit-text").value.trim();
        const fontSize = Number(document.querySelector("#edit-size").value);
        const opacity = Number(document.querySelector("#edit-opacity").value);
        const color = hexToRgb(document.querySelector("#edit-color").value);
        pdf.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          page.drawText(watermark, { x: width / 2 - (watermark.length * fontSize * 0.24), y: height / 2, size: fontSize, font, color: rgb(color.r / 255, color.g / 255, color.b / 255), rotate: degrees(35), opacity });
        });
        downloadBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "corechiper-watermarked.pdf");
        setStatus("Watermark berhasil ditambahkan ke PDF.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderConvertPdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "convert-file", listId: "convert-file-list", label: "Pilih file PDF", accept: ".pdf,application/pdf", note: "Ekstrak isi teks utama dari PDF." })}<label class="tool-field full"><span class="tool-label">Hasil ekstraksi</span><textarea class="tool-textarea" id="convert-output" placeholder="Teks hasil ekstraksi akan muncul di sini."></textarea></label></div><div class="action-row"><button class="button button-primary" id="convert-run" type="button">Ekstrak Teks</button><button class="button secondary-button" id="convert-download" type="button">Unduh TXT</button></div>`;
    const input = document.querySelector("#convert-file");
    const list = document.querySelector("#convert-file-list");
    const output = document.querySelector("#convert-output");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#convert-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try { setStatus("Mengekstrak teks dari PDF..."); output.value = await extractPdfText(file); setStatus("Teks berhasil diekstrak dari PDF."); } catch (error) { setStatus(error.message, "error"); }
    });
    document.querySelector("#convert-download").addEventListener("click", () => {
      if (!output.value.trim()) return setStatus("Belum ada teks yang bisa diunduh.", "warn");
      downloadBlob(new Blob([output.value], { type: "text/plain;charset=utf-8" }), "corechiper-pdf.txt");
      setStatus("File TXT berhasil diunduh.");
    });
  }

  function renderCompressPdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "compress-pdf-file", listId: "compress-pdf-list", label: "Pilih file PDF", accept: ".pdf,application/pdf", note: "Optimasi ini paling efektif untuk PDF umum tanpa proteksi." })}<div class="result-card full"><h3>Perbandingan Ukuran</h3><div class="stats-grid"><div class="stat-chip"><strong id="pdf-before">-</strong><span>Sebelum</span></div><div class="stat-chip"><strong id="pdf-after">-</strong><span>Sesudah</span></div></div></div></div><div class="action-row"><button class="button button-primary" id="compress-pdf-run" type="button">Optimalkan PDF</button></div>`;
    const input = document.querySelector("#compress-pdf-file");
    const list = document.querySelector("#compress-pdf-list");
    input.addEventListener("change", () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      const file = input.files[0];
      document.querySelector("#pdf-before").textContent = file ? bytesLabel(file.size) : "-";
      document.querySelector("#pdf-after").textContent = "-";
    });
    document.querySelector("#compress-pdf-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try {
        setStatus("Mengoptimalkan PDF...");
        const { PDFDocument } = await ensureLibrary("pdfLib");
        const pdf = await PDFDocument.load(await readAsArrayBuffer(file));
        const result = await pdf.save({ useObjectStreams: true, addDefaultPage: false });
        document.querySelector("#pdf-after").textContent = bytesLabel(result.length);
        downloadBlob(new Blob([result], { type: "application/pdf" }), "corechiper-optimized.pdf");
        setStatus("PDF teroptimasi sudah siap diunduh. Hasil kompresi bisa berbeda tergantung struktur file.", result.length >= file.size ? "warn" : "info");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderPdfToImage() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "pdf-image-file", listId: "pdf-image-list", label: "Pilih file PDF", accept: ".pdf,application/pdf", note: "Setiap halaman akan diubah menjadi gambar." })}<label class="tool-field"><span class="tool-label">Format output</span><select class="tool-select" id="pdf-image-format"><option value="png">PNG</option><option value="jpeg">JPEG</option></select></label><label class="tool-field"><span class="tool-label">Skala render</span><input class="tool-input" id="pdf-image-scale" type="number" value="1.8" min="1" max="3" step="0.2"></label></div><div class="tool-preview" id="tool-preview"><p class="small-note">Preview halaman pertama akan tampil di sini.</p></div><div class="action-row"><button class="button button-primary" id="pdf-image-run" type="button">Konversi ke Gambar</button></div>`;
    const input = document.querySelector("#pdf-image-file");
    const list = document.querySelector("#pdf-image-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#pdf-image-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try {
        setStatus("Mengubah PDF menjadi gambar...");
        const JSZip = await ensureLibrary("jszip");
        const zip = new JSZip();
        const format = document.querySelector("#pdf-image-format").value;
        const mime = format === "png" ? "image/png" : "image/jpeg";
        const quality = format === "png" ? undefined : 0.92;
        let previewSet = false;
        await renderPdfPages(file, Number(document.querySelector("#pdf-image-scale").value), async (canvas, pageIndex) => {
          if (!previewSet) { previewSet = true; showPreview(canvas); }
          zip.file(`page-${pageIndex}.${format}`, await canvasToBlob(canvas, mime, quality));
        });
        downloadBlob(await zip.generateAsync({ type: "blob" }), "corechiper-pdf-images.zip");
        setStatus("Semua halaman PDF berhasil diekspor menjadi gambar.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderCompressImage() { renderCanvasImageTool({ buttonLabel: "Kompres Gambar", extraFields: `<label class="tool-field"><span class="tool-label">Format output</span><select class="tool-select" id="image-output-format"><option value="image/jpeg">JPEG</option><option value="image/webp">WEBP</option></select></label><label class="tool-field"><span class="tool-label">Kualitas (0.1 - 1)</span><input class="tool-input" id="image-quality" type="number" min="0.1" max="1" step="0.05" value="0.72"></label>`, onRun: async ({ image, canvas }) => { canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; canvas.getContext("2d").drawImage(image, 0, 0); const format = document.querySelector("#image-output-format").value; return { blob: await canvasToBlob(canvas, format, Number(document.querySelector("#image-quality").value)), filename: `compressed.${format.includes("jpeg") ? "jpg" : "webp"}` }; } }); }
  function renderConvertImage() { renderCanvasImageTool({ buttonLabel: "Konversi Gambar", extraFields: `<label class="tool-field"><span class="tool-label">Format output</span><select class="tool-select" id="convert-image-format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WEBP</option></select></label>`, onRun: async ({ image, canvas }) => { canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; canvas.getContext("2d").drawImage(image, 0, 0); const format = document.querySelector("#convert-image-format").value; return { blob: await canvasToBlob(canvas, format, 0.92), filename: `converted.${format.split("/")[1].replace("jpeg", "jpg")}` }; } }); }
  function renderResizeImage() { renderCanvasImageTool({ buttonLabel: "Resize Gambar", extraFields: `<label class="tool-field"><span class="tool-label">Lebar</span><input class="tool-input" id="resize-width" type="number" min="1"></label><label class="tool-field"><span class="tool-label">Tinggi</span><input class="tool-input" id="resize-height" type="number" min="1"></label><label class="tool-field full"><span class="tool-label">Rasio</span><select class="tool-select" id="resize-lock"><option value="yes">Pertahankan rasio</option><option value="no">Bebas</option></select></label>`, onLoaded(image) { document.querySelector("#resize-width").value = image.naturalWidth; document.querySelector("#resize-height").value = image.naturalHeight; }, onRun: async ({ image, canvas }) => { const widthInput = document.querySelector("#resize-width"); const heightInput = document.querySelector("#resize-height"); if (document.querySelector("#resize-lock").value === "yes") { const ratio = image.naturalWidth / image.naturalHeight; if (document.activeElement === widthInput) heightInput.value = Math.round(Number(widthInput.value) / ratio); if (document.activeElement === heightInput) widthInput.value = Math.round(Number(heightInput.value) * ratio); } const width = Number(widthInput.value); const height = Number(heightInput.value); canvas.width = width; canvas.height = height; canvas.getContext("2d").drawImage(image, 0, 0, width, height); return { blob: await canvasToBlob(canvas, "image/png"), filename: "resized.png" }; } }); }
  function renderCropImage() { renderCanvasImageTool({ buttonLabel: "Crop Gambar", extraFields: `<label class="tool-field"><span class="tool-label">X</span><input class="tool-input" id="crop-x" type="number" min="0" value="0"></label><label class="tool-field"><span class="tool-label">Y</span><input class="tool-input" id="crop-y" type="number" min="0" value="0"></label><label class="tool-field"><span class="tool-label">Lebar crop</span><input class="tool-input" id="crop-width" type="number" min="1"></label><label class="tool-field"><span class="tool-label">Tinggi crop</span><input class="tool-input" id="crop-height" type="number" min="1"></label>`, onLoaded(image) { document.querySelector("#crop-width").value = image.naturalWidth; document.querySelector("#crop-height").value = image.naturalHeight; }, onRun: async ({ image, canvas }) => { const x = Number(document.querySelector("#crop-x").value); const y = Number(document.querySelector("#crop-y").value); const width = Number(document.querySelector("#crop-width").value); const height = Number(document.querySelector("#crop-height").value); canvas.width = width; canvas.height = height; canvas.getContext("2d").drawImage(image, x, y, width, height, 0, 0, width, height); return { blob: await canvasToBlob(canvas, "image/png"), filename: "cropped.png" }; } }); }

  function renderWordCounter() {
    ui.workspace.innerHTML = html`<label class="tool-field full"><span class="tool-label">Masukkan teks</span><textarea class="tool-textarea" id="word-counter-input" placeholder="Tempel artikel, caption, atau catatan Anda di sini..."></textarea></label><div class="stats-grid" id="word-counter-stats"></div>`;
    const input = document.querySelector("#word-counter-input");
    const stats = document.querySelector("#word-counter-stats");
    const update = () => {
      const value = input.value;
      const words = value.trim() ? value.trim().split(/\s+/).length : 0;
      const chars = value.length;
      const charsNoSpaces = value.replace(/\s/g, "").length;
      const lines = value ? value.split(/\n/).length : 0;
      const reading = words ? Math.max(1, Math.ceil(words / 200)) : 0;
      stats.innerHTML = [["Kata", words], ["Karakter", chars], ["Tanpa Spasi", charsNoSpaces], ["Baris", lines], ["Menit Baca", reading]].map(([label, number]) => `<div class="stat-chip"><strong>${formatNumber(number, 0)}</strong><span>${label}</span></div>`).join("");
    };
    input.addEventListener("input", update);
    update();
  }

  function renderRemoveSpaces() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field full"><span class="tool-label">Teks sumber</span><textarea class="tool-textarea" id="space-input"></textarea></label><label class="tool-field"><span class="tool-label">Opsi 1</span><select class="tool-select" id="space-collapse"><option value="yes">Gabungkan spasi ganda</option><option value="no">Biarkan</option></select></label><label class="tool-field"><span class="tool-label">Opsi 2</span><select class="tool-select" id="space-empty"><option value="yes">Hapus baris kosong</option><option value="no">Biarkan</option></select></label><label class="tool-field full"><span class="tool-label">Hasil</span><textarea class="tool-textarea" id="space-output"></textarea></label></div><div class="action-row"><button class="button button-primary" id="space-run" type="button">Rapikan Teks</button><button class="button secondary-button" id="space-copy" type="button">Salin Hasil</button></div>`;
    document.querySelector("#space-run").addEventListener("click", () => {
      let text = document.querySelector("#space-input").value;
      text = text.split("\n").map((line) => line.trim()).join("\n");
      if (document.querySelector("#space-collapse").value === "yes") text = text.replace(/[ \t]+/g, " ");
      if (document.querySelector("#space-empty").value === "yes") text = text.split("\n").filter((line) => line.trim()).join("\n");
      document.querySelector("#space-output").value = text;
      setStatus("Teks berhasil dirapikan.");
    });
    document.querySelector("#space-copy").addEventListener("click", async () => {
      const value = document.querySelector("#space-output").value;
      if (!value) return setStatus("Belum ada hasil untuk disalin.", "warn");
      await navigator.clipboard.writeText(value);
      setStatus("Hasil berhasil disalin ke clipboard.");
    });
  }

  function renderCaseConverter() {
    ui.workspace.innerHTML = html`<label class="tool-field full"><span class="tool-label">Masukkan teks</span><textarea class="tool-textarea" id="case-input"></textarea></label><div class="tool-toolbar">${["uppercase", "lowercase", "title", "sentence", "camel", "snake", "kebab"].map((mode) => `<button class="button secondary-button" type="button" data-case="${mode}">${mode}</button>`).join("")}</div><label class="tool-field full"><span class="tool-label">Hasil</span><textarea class="tool-textarea" id="case-output"></textarea></label>`;
    const input = document.querySelector("#case-input");
    const output = document.querySelector("#case-output");
    document.querySelectorAll("[data-case]").forEach((button) => {
      button.addEventListener("click", () => {
        output.value = convertCase(input.value, button.dataset.case);
        setStatus(`Teks berhasil diubah ke mode ${button.dataset.case}.`);
      });
    });
  }

  function renderTextSorter() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field full"><span class="tool-label">Masukkan daftar teks, satu item per baris</span><textarea class="tool-textarea" id="sort-input"></textarea></label><label class="tool-field"><span class="tool-label">Mode sortir</span><select class="tool-select" id="sort-mode"><option value="asc">A - Z</option><option value="desc">Z - A</option><option value="random">Acak</option></select></label><label class="tool-field"><span class="tool-label">Duplikat</span><select class="tool-select" id="sort-dedupe"><option value="no">Biarkan</option><option value="yes">Hapus duplikat</option></select></label><label class="tool-field full"><span class="tool-label">Hasil</span><textarea class="tool-textarea" id="sort-output"></textarea></label></div><div class="action-row"><button class="button button-primary" id="sort-run" type="button">Sort Teks</button></div>`;
    document.querySelector("#sort-run").addEventListener("click", () => {
      let lines = document.querySelector("#sort-input").value.split("\n").map((line) => line.trim()).filter(Boolean);
      if (document.querySelector("#sort-dedupe").value === "yes") lines = [...new Set(lines)];
      const mode = document.querySelector("#sort-mode").value;
      if (mode === "asc") lines.sort((a, b) => a.localeCompare(b));
      if (mode === "desc") lines.sort((a, b) => b.localeCompare(a));
      if (mode === "random") lines = lines.sort(() => Math.random() - 0.5);
      document.querySelector("#sort-output").value = lines.join("\n");
      setStatus("Teks berhasil diproses.");
    });
  }

  function renderJpgToPng() { renderSpecialConvertTool("image/png", "converted.png", "Unggah file JPG untuk diubah ke PNG."); }

  function renderPngToJpg() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "png-jpg-file", listId: "png-jpg-list", label: "Pilih PNG", accept: ".png,image/png", note: "Area transparan akan diisi warna latar belakang." })}<label class="tool-field"><span class="tool-label">Warna latar</span><input class="tool-input" id="png-jpg-bg" type="color" value="#ffffff"></label><label class="tool-field"><span class="tool-label">Kualitas</span><input class="tool-input" id="png-jpg-quality" type="number" min="0.1" max="1" step="0.05" value="0.9"></label></div><div class="tool-preview" id="tool-preview"><p class="small-note">Preview hasil JPG akan muncul di sini.</p></div><div class="action-row"><button class="button button-primary" id="png-jpg-run" type="button">Konversi ke JPG</button></div>`;
    const input = document.querySelector("#png-jpg-file");
    const list = document.querySelector("#png-jpg-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#png-jpg-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PNG terlebih dahulu.", "warn");
      try {
        setStatus("Mengubah PNG ke JPG...");
        const image = await loadImageFromFile(file);
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        context.fillStyle = document.querySelector("#png-jpg-bg").value;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        showPreview(canvas);
        downloadBlob(await canvasToBlob(canvas, "image/jpeg", Number(document.querySelector("#png-jpg-quality").value)), "converted.jpg");
        setStatus("PNG berhasil diubah ke JPG.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderPdfToWord() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "pdf-word-file", listId: "pdf-word-list", label: "Pilih PDF", accept: ".pdf,application/pdf", note: "Tool ini lebih rapi untuk PDF berbasis teks digital dibanding PDF hasil scan gambar." })}</div><div class="tool-preview document-preview" id="tool-preview"><p class="small-note">Preview layout Word akan muncul di sini.</p></div><div class="action-row"><button class="button button-primary" id="pdf-word-run" type="button">Konversi ke DOC</button></div>`;
    const input = document.querySelector("#pdf-word-file");
    const list = document.querySelector("#pdf-word-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#pdf-word-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file PDF terlebih dahulu.", "warn");
      try {
        setStatus("Mengubah PDF ke DOC...");
        const pages = await extractPdfStructured(file);
        const previewMarkup = pages.map((page, index) => `
          <section class="pdf-word-page">
            <div class="pdf-word-sheet" style="width:${page.width}px; min-height:${page.height}px;">
              ${page.lines.map((line) => `<p class="pdf-word-line" style="margin-left:${Math.max(0, line.left)}px; font-size:${Math.min(20, Math.max(11, line.fontSize))}px;">${escapeHtml(line.text)}</p>`).join("")}
            </div>
            <div class="pdf-word-page-label">Halaman ${index + 1}</div>
          </section>
        `).join("");
        showPreview(`<div id="pdf-word-render">${previewMarkup}</div>`);
        const htmlDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>CoreChiper PDF to Word</title><style>
          body{font-family:Calibri,Arial,sans-serif;background:#fff;color:#111;margin:0;padding:24px;}
          .pdf-word-page{page-break-after:always;margin:0 0 24px;}
          .pdf-word-page:last-child{page-break-after:auto;}
          .pdf-word-sheet{background:#fff;border:1px solid #ddd;padding:28px 24px;box-sizing:border-box;}
          .pdf-word-line{margin-top:0;margin-bottom:0.45em;white-space:pre-wrap;line-height:1.3;}
          .pdf-word-page-label{font-size:12px;color:#666;text-align:center;margin-top:8px;}
        </style></head><body>${previewMarkup}</body></html>`;
        downloadBlob(new Blob([htmlDoc], { type: "application/msword" }), "corechiper.doc");
        setStatus("File DOC berhasil dibuat dengan layout yang lebih terjaga.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderWordToPdf() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "word-pdf-file", listId: "word-pdf-list", label: "Pilih DOCX atau TXT", accept: ".docx,.txt,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document", note: "Dokumen akan dipreview lalu diekspor dari preview tersebut agar hasil PDF tidak kosong." })}</div><div class="tool-preview document-preview" id="tool-preview"><p class="small-note">Preview dokumen akan muncul di sini.</p></div><div class="action-row"><button class="button button-primary" id="word-pdf-run" type="button">Konversi ke PDF</button></div>`;
    const input = document.querySelector("#word-pdf-file");
    const list = document.querySelector("#word-pdf-list");
    const buildDocumentMarkup = async (file) => {
      const documentData = await extractWordDocument(file);
      return {
        html: `<div class="document-preview-sheet">${documentData.html}</div>`,
        text: documentData.text,
      };
    };
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#word-pdf-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file DOCX atau TXT terlebih dahulu.", "warn");
      try {
        setStatus("Menyiapkan preview dokumen...");
        const documentData = await buildDocumentMarkup(file);
        showPreview(`<div id="word-pdf-render" class="document-preview-frame">${documentData.html}</div>`);
        if (!documentData.text.trim()) {
          return setStatus("Isi dokumen tidak terbaca untuk diekspor. Coba simpan ulang file sebagai DOCX standar atau TXT.", "warn");
        }
        if (documentData.rich) {
          let exportTarget = null;
          try {
            exportTarget = createExportStage(documentData.html, "document-export-sheet rich-export-sheet");
            setStatus("Membuat PDF dengan layout yang lebih mirip Word...");
            const html2pdf = await ensureLibrary("html2pdf");
            await new Promise((resolve) => setTimeout(resolve, 180));
            await html2pdf().set({
              margin: [8, 8, 8, 8],
              filename: "corechiper-word-to-pdf.pdf",
              image: { type: "jpeg", quality: 0.98 },
              html2canvas: {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff",
                windowWidth: 794,
                scrollX: 0,
                scrollY: 0,
              },
              jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
              pagebreak: { mode: ["css", "legacy"] },
            }).from(exportTarget).save();
            setStatus("Dokumen berhasil dikonversi ke PDF dengan format yang lebih mirip Word.");
          } catch (error) {
            setStatus("Mode layout penuh gagal, beralih ke mode teks aman...", "warn");
            await exportTextDocumentToPdf(documentData.text, "corechiper-word-to-pdf.pdf");
            setStatus("Dokumen berhasil dikonversi ke PDF lewat mode aman. Format bisa sedikit berbeda.");
          } finally {
            if (exportTarget) exportTarget.remove();
          }
        } else {
          setStatus("Membuat PDF dari isi dokumen...");
          await exportTextDocumentToPdf(documentData.text, "corechiper-word-to-pdf.pdf");
          setStatus("Dokumen berhasil dikonversi ke PDF dan tidak kosong.");
        }
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderBmi() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field"><span class="tool-label">Tinggi (cm)</span><input class="tool-input" id="bmi-height" type="number" min="50" max="260" value="170"></label><label class="tool-field"><span class="tool-label">Berat (kg)</span><input class="tool-input" id="bmi-weight" type="number" min="10" max="350" value="65"></label></div><div class="action-row"><button class="button button-primary" id="bmi-run" type="button">Hitung BMI</button></div><div class="result-card"><div class="metric-highlight" id="bmi-result">-</div><p id="bmi-category" class="small-note">Kategori IMT standar Indonesia akan muncul di sini.</p></div>`;
    document.querySelector("#bmi-run").addEventListener("click", () => {
      const height = Number(document.querySelector("#bmi-height").value) / 100;
      const weight = Number(document.querySelector("#bmi-weight").value);
      const bmi = weight / (height * height);
      let category = "Obesitas";
      if (bmi < 18.5) category = "Berat badan kurang";
      else if (bmi <= 25) category = "Normal";
      else if (bmi <= 27) category = "Berat badan berlebih";
      document.querySelector("#bmi-result").textContent = bmi.toFixed(1);
      document.querySelector("#bmi-category").textContent = `Kategori IMT Indonesia: ${category}`;
      setStatus("BMI berhasil dihitung dengan standar Indonesia.");
    });
  }

  function renderDiscount() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field"><span class="tool-label">Harga awal</span><input class="tool-input" id="discount-price" type="number" min="0" value="100000"></label><label class="tool-field"><span class="tool-label">Diskon (%)</span><input class="tool-input" id="discount-rate" type="number" min="0" max="100" value="20"></label><label class="tool-field"><span class="tool-label">Pajak (%)</span><input class="tool-input" id="discount-tax" type="number" min="0" max="100" value="0"></label></div><div class="action-row"><button class="button button-primary" id="discount-run" type="button">Hitung Harga Akhir</button></div><div class="stats-grid" id="discount-stats"></div>`;
    document.querySelector("#discount-run").addEventListener("click", () => {
      const price = Number(document.querySelector("#discount-price").value);
      const rate = Number(document.querySelector("#discount-rate").value) / 100;
      const tax = Number(document.querySelector("#discount-tax").value) / 100;
      const discountValue = price * rate;
      const afterDiscount = price - discountValue;
      const finalValue = afterDiscount + afterDiscount * tax;
      document.querySelector("#discount-stats").innerHTML = [["Potongan", `Rp ${formatNumber(discountValue)}`], ["Setelah Diskon", `Rp ${formatNumber(afterDiscount)}`], ["Harga Akhir", `Rp ${formatNumber(finalValue)}`]].map(([label, value]) => `<div class="stat-chip"><strong>${value}</strong><span>${label}</span></div>`).join("");
      setStatus("Harga akhir berhasil dihitung.");
    });
  }

  function renderPercentage() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field full"><span class="tool-label">Mode hitung</span><select class="tool-select" id="percentage-mode"><option value="of">Berapa hasil X% dari Y</option><option value="change">Berapa persen perubahan dari A ke B</option><option value="portion">X adalah berapa persen dari Y</option></select></label><label class="tool-field"><span class="tool-label">Nilai A / X</span><input class="tool-input" id="percentage-a" type="number" value="25"></label><label class="tool-field"><span class="tool-label">Nilai B / Y</span><input class="tool-input" id="percentage-b" type="number" value="200"></label></div><div class="action-row"><button class="button button-primary" id="percentage-run" type="button">Hitung Persentase</button></div><div class="result-card"><div class="metric-highlight" id="percentage-result">-</div></div>`;
    document.querySelector("#percentage-run").addEventListener("click", () => {
      const mode = document.querySelector("#percentage-mode").value;
      const a = Number(document.querySelector("#percentage-a").value);
      const b = Number(document.querySelector("#percentage-b").value);
      let result = 0;
      if (mode === "of") result = (a / 100) * b;
      if (mode === "change") result = ((b - a) / a) * 100;
      if (mode === "portion") result = (a / b) * 100;
      document.querySelector("#percentage-result").textContent = mode === "of" ? formatNumber(result) : `${formatNumber(result)}%`;
      setStatus("Perhitungan persentase selesai.");
    });
  }

  function renderQrGenerator() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field full"><span class="tool-label">Teks atau URL</span><textarea class="tool-textarea" id="qr-text">https://corechipertools.local</textarea></label><label class="tool-field"><span class="tool-label">Ukuran</span><input class="tool-input" id="qr-size" type="number" value="220" min="120" max="480"></label><label class="tool-field"><span class="tool-label">Warna</span><input class="tool-input" id="qr-color" type="color" value="#182433"></label></div><div class="tool-preview" id="tool-preview"><div class="qr-output"><p class="small-note">QR code akan muncul di sini.</p></div></div><div class="action-row"><button class="button button-primary" id="qr-run" type="button">Generate QR</button><button class="button secondary-button" id="qr-download" type="button">Unduh PNG</button></div>`;
    const render = async () => {
      const QRCode = await ensureLibrary("qrcode");
      const preview = document.querySelector("#tool-preview");
      preview.innerHTML = '<div id="qr-stage" class="qr-output"></div>';
      new QRCode(document.querySelector("#qr-stage"), { text: document.querySelector("#qr-text").value, width: Number(document.querySelector("#qr-size").value), height: Number(document.querySelector("#qr-size").value), colorDark: document.querySelector("#qr-color").value, colorLight: "#ffffff" });
    };
    document.querySelector("#qr-run").addEventListener("click", async () => { try { await render(); setStatus("QR code berhasil dibuat."); } catch (error) { setStatus(error.message, "error"); } });
    document.querySelector("#qr-download").addEventListener("click", async () => {
      const canvas = document.querySelector("#tool-preview canvas");
      if (!canvas) return setStatus("Generate QR code terlebih dahulu.", "warn");
      downloadBlob(await canvasToBlob(canvas, "image/png"), "corechiper-qr.png");
      setStatus("QR code berhasil diunduh.");
    });
    render();
  }

  function renderPasswordGenerator() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field"><span class="tool-label">Panjang</span><input class="tool-input" id="pass-length" type="number" min="6" max="64" value="16"></label><label class="tool-field"><span class="tool-label">Huruf besar</span><select class="tool-select" id="pass-upper"><option value="yes">Ya</option><option value="no">Tidak</option></select></label><label class="tool-field"><span class="tool-label">Angka</span><select class="tool-select" id="pass-number"><option value="yes">Ya</option><option value="no">Tidak</option></select></label><label class="tool-field"><span class="tool-label">Simbol</span><select class="tool-select" id="pass-symbol"><option value="yes">Ya</option><option value="no">Tidak</option></select></label></div><div class="result-card"><div class="metric-highlight" id="pass-output">-</div><p id="pass-strength" class="small-note">Tekan generate untuk membuat password.</p></div><div class="action-row"><button class="button button-primary" id="pass-run" type="button">Generate Password</button><button class="button secondary-button" id="pass-copy" type="button">Salin</button></div>`;
    const generate = () => {
      const lower = "abcdefghijkmnopqrstuvwxyz";
      const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
      const numbers = "23456789";
      const symbols = "!@#$%^&*_-+=";
      let pool = lower;
      if (document.querySelector("#pass-upper").value === "yes") pool += upper;
      if (document.querySelector("#pass-number").value === "yes") pool += numbers;
      if (document.querySelector("#pass-symbol").value === "yes") pool += symbols;
      const length = Number(document.querySelector("#pass-length").value);
      let password = "";
      crypto.getRandomValues(new Uint32Array(length)).forEach((value) => { password += pool[value % pool.length]; });
      document.querySelector("#pass-output").textContent = password;
      document.querySelector("#pass-strength").textContent = `Kekuatan: ${length >= 16 && pool.length > 50 ? "Sangat kuat" : length >= 12 ? "Kuat" : "Cukup"}`;
      setStatus("Password berhasil dibuat.");
    };
    document.querySelector("#pass-run").addEventListener("click", generate);
    document.querySelector("#pass-copy").addEventListener("click", async () => {
      const text = document.querySelector("#pass-output").textContent;
      if (!text || text === "-") return setStatus("Generate password terlebih dahulu.", "warn");
      await navigator.clipboard.writeText(text);
      setStatus("Password berhasil disalin.");
    });
    generate();
  }

  function renderColorPicker() {
    ui.workspace.innerHTML = html`<div class="tool-form-grid"><label class="tool-field"><span class="tool-label">Warna utama</span><input class="tool-input" id="color-main" type="color" value="#e6672e"></label><label class="tool-field"><span class="tool-label">Nilai HEX</span><input class="tool-input" id="color-hex" type="text" value="#e6672e"></label></div><div class="action-row"><button class="button button-primary" id="color-run" type="button">Generate Palette</button><button class="button secondary-button" id="color-eye" type="button">Ambil dari layar</button></div><div class="palette-grid" id="color-palette"></div>`;
    const renderPalette = (hex) => {
      const rgb = hexToRgb(hex);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const shades = [-24, -12, 0, 12, 24].map((offset) => hslToHex(hsl.h, hsl.s, Math.max(5, Math.min(95, hsl.l + offset))));
      document.querySelector("#color-palette").innerHTML = shades.map((color) => { const rgbValue = hexToRgb(color); return `<div class="palette-card"><div class="palette-swatch" style="background:${color}"></div><strong>${color}</strong><div>rgb(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b})</div></div>`; }).join("");
      setStatus("Palette warna berhasil dibuat.");
    };
    document.querySelector("#color-run").addEventListener("click", () => { const hex = document.querySelector("#color-hex").value.trim(); document.querySelector("#color-main").value = hex; renderPalette(hex); });
    document.querySelector("#color-main").addEventListener("input", (event) => { document.querySelector("#color-hex").value = event.target.value; renderPalette(event.target.value); });
    document.querySelector("#color-eye").addEventListener("click", async () => {
      if (!("EyeDropper" in window)) return setStatus("Browser ini belum mendukung EyeDropper API.", "warn");
      const result = await new window.EyeDropper().open();
      document.querySelector("#color-main").value = result.sRGBHex;
      document.querySelector("#color-hex").value = result.sRGBHex;
      renderPalette(result.sRGBHex);
    });
    renderPalette("#e6672e");
  }

  function createPdfStudio(options = {}) {
    ui.workspace.innerHTML = html`
      <div class="pdf-studio-shell">
        <section class="result-card pdf-studio-panel">
          <div class="tool-form-grid">
            ${inputFileTemplate({ id: options.inputId || "studio-pdf-file", listId: options.listId || "studio-pdf-list", label: options.uploadLabel || "Unggah PDF", accept: ".pdf,application/pdf", note: options.uploadNote || "Tarik PDF ke area ini atau klik untuk memilih file." })}
            ${options.modeFields || ""}
          </div>
          <div class="action-row">${options.actions || ""}</div>
          ${options.extraPanel || ""}
        </section>
        <section class="result-card pdf-studio-panel">
          <div class="studio-head">
            <div>
              <h3>Live Preview</h3>
              <p class="small-note">${options.previewNote || "PDF akan dirender per halaman, lalu elemen bisa digeser di atas preview."}</p>
            </div>
            <div class="studio-chip" id="studio-page-indicator">Belum ada PDF dimuat</div>
          </div>
          ${options.previewToolbar || ""}
          <div class="pdf-studio-scroll" id="pdf-studio-preview"><p class="small-note">Upload PDF untuk mulai edit.</p></div>
        </section>
      </div>
    `;
    const state = {
      file: null,
      previewPages: [],
      items: [],
      selectedId: null,
      currentPage: 0,
      pendingPlacement: null,
      clipboardItem: null,
      progress: createProgressCard(options.progressTitle || "Progress Editor PDF"),
    };
    const input = document.querySelector(`#${options.inputId || "studio-pdf-file"}`);
    const list = document.querySelector(`#${options.listId || "studio-pdf-list"}`);
    const preview = document.querySelector("#pdf-studio-preview");
    const pageIndicator = document.querySelector("#studio-page-indicator");

    const getSelectedItem = () => state.items.find((item) => item.id === state.selectedId) || null;
    const selectItem = (id) => {
      state.selectedId = id;
      preview.querySelectorAll(".pdf-overlay-item").forEach((element) => element.classList.toggle("selected", element.dataset.itemId === id));
      if (typeof state.onSelectionChange === "function") state.onSelectionChange(getSelectedItem());
      if (typeof options.onSelect === "function") options.onSelect(state, getSelectedItem());
    };
    const updatePageIndicator = () => {
      const total = state.previewPages.length;
      pageIndicator.textContent = total ? `Halaman ${state.currentPage + 1} dari ${total}` : "Belum ada PDF dimuat";
    };
    const refreshPageMetrics = () => {
      state.previewPages.forEach((pageData) => {
        const rect = pageData.overlay.getBoundingClientRect();
        pageData.displayWidth = rect.width || pageData.canvas.width;
        pageData.displayHeight = rect.height || pageData.canvas.height;
      });
    };
    const renderItems = () => {
      refreshPageMetrics();
      state.previewPages.forEach((pageData, pageIndex) => {
        pageData.overlay.innerHTML = "";
        state.items.filter((item) => item.pageIndex === pageIndex).forEach((item) => {
          const metrics = getDisplayMetrics(pageData, item);
          const element = document.createElement("button");
          element.type = "button";
          element.className = `pdf-overlay-item ${item.kind}`;
          element.dataset.itemId = item.id;
          element.style.left = `${metrics.x}px`;
          element.style.top = `${metrics.y}px`;
          element.style.width = `${metrics.itemWidth}px`;
          element.style.height = `${metrics.itemHeight}px`;
          element.style.opacity = item.opacity ?? 1;
          element.style.transform = `rotate(${item.rotation || 0}deg)`;
          if (item.kind === "text") {
            element.innerHTML = `<span style="font-size:${item.fontSize || 28}px;color:${item.color || "#182433"}">${escapeHtml(item.text || "")}</span>`;
          } else if (item.kind === "redact") {
            element.innerHTML = `<span>${item.redactStyle}</span>`;
            element.dataset.style = item.redactStyle;
          } else {
            element.innerHTML = `<img src="${item.dataUrl}" alt="${item.kind}" draggable="false">`;
          }
          element.addEventListener("click", (event) => {
            event.stopPropagation();
            selectItem(item.id);
          });
          const handle = document.createElement("span");
          handle.className = "pdf-resize-handle";
          handle.setAttribute("aria-hidden", "true");
          element.appendChild(handle);
          attachDragBehavior(element, item, pageData, state, renderItems, options.onSelect);
          attachResizeBehavior(handle, item, pageData, state, renderItems, options.onSelect);
          pageData.overlay.appendChild(element);
        });
      });
      if (typeof state.onSelectionChange === "function") state.onSelectionChange(getSelectedItem());
    };
    const addItem = (item) => {
      state.items.push(item);
      selectItem(item.id);
      renderItems();
    };
    const cloneStudioItem = (item, overrides = {}) => ({
      ...structuredClone({
        ...item,
        id: `item-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      }),
      ...overrides,
    });
    const removeSelected = () => {
      if (!state.selectedId) return;
      state.items = state.items.filter((item) => item.id !== state.selectedId);
      state.selectedId = null;
      renderItems();
    };
    const loadPdf = async (file) => {
      const pdfjsLib = await ensureLibrary("pdfjs");
      state.file = file;
      state.items = [];
      state.selectedId = null;
      state.previewPages = [];
      preview.innerHTML = "";
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([file])}`;
      const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) }).promise;
      state.progress.update(6, "Membaca struktur PDF...");
      for (let index = 1; index <= pdf.numPages; index += 1) {
        const page = await pdf.getPage(index);
        const unitViewport = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: 1.15 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: context, viewport }).promise;
        const wrapper = document.createElement("div");
        wrapper.className = "pdf-page-stage";
        wrapper.dataset.pageIndex = String(index - 1);
        wrapper.innerHTML = `<div class="pdf-page-paper"></div>`;
        wrapper.querySelector(".pdf-page-paper").appendChild(canvas);
        const overlay = document.createElement("div");
        overlay.className = "pdf-overlay-layer";
        wrapper.appendChild(overlay);
        const label = document.createElement("div");
        label.className = "pdf-page-caption";
        label.textContent = `Halaman ${index}`;
        wrapper.appendChild(label);
        wrapper.addEventListener("click", (event) => {
          state.currentPage = index - 1;
          updatePageIndicator();
          refreshPageMetrics();
          if (state.pendingPlacement) {
            const rect = overlay.getBoundingClientRect();
            const scaleX = canvas.width / Math.max(rect.width, 1);
            const scaleY = canvas.height / Math.max(rect.height, 1);
            const nextItem = state.pendingPlacement({
              pageIndex: index - 1,
              x: clamp((event.clientX - rect.left) - 90, 0, rect.width - 40),
              y: clamp((event.clientY - rect.top) - 40, 0, rect.height - 24),
              pageWidth: rect.width,
              pageHeight: rect.height,
            });
            nextItem.canvasX = clamp((nextItem.x ?? 0) * scaleX, 0, canvas.width);
            nextItem.canvasY = clamp((nextItem.y ?? 0) * scaleY, 0, canvas.height);
            nextItem.canvasWidth = clamp((nextItem.width ?? 180) * scaleX, 40, canvas.width);
            nextItem.canvasHeight = clamp((nextItem.height ?? 80) * scaleY, 24, canvas.height);
            syncItemLegacyRatios({ canvas }, nextItem);
            syncItemPdfBox({ canvas, pdfWidth: unitViewport.width, pdfHeight: unitViewport.height }, nextItem);
            state.pendingPlacement = null;
            addItem(nextItem);
            setStatus("Elemen diletakkan ke halaman. Anda bisa tarik dan resize langsung dengan kursor.");
          } else if (!event.target.closest(".pdf-overlay-item")) {
            selectItem(null);
          }
        });
        preview.appendChild(wrapper);
        const rawView = page.view || [0, 0, canvas.width, canvas.height];
        state.previewPages.push({
          wrapper,
          canvas,
          overlay,
          width: canvas.width,
          height: canvas.height,
          displayWidth: canvas.width,
          displayHeight: canvas.height,
          pdfWidth: unitViewport.width,
          pdfHeight: unitViewport.height,
          pdfViewX: rawView[0] || 0,
          pdfViewY: rawView[1] || 0,
          pdfViewWidth: (rawView[2] || canvas.width) - (rawView[0] || 0),
          pdfViewHeight: (rawView[3] || canvas.height) - (rawView[1] || 0),
        });
        state.progress.update(percentLabel(index, pdf.numPages), `Merender halaman ${index} dari ${pdf.numPages}...`);
      }
      refreshPageMetrics();
      state.currentPage = 0;
      updatePageIndicator();
      state.progress.update(100, "Preview PDF siap diedit.");
      if (typeof options.onLoaded === "function") options.onLoaded(state);
    };
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        setStatus("PDF dimuat ke editor...");
        await loadPdf(file);
        preview.scrollIntoView({ behavior: "smooth", block: "start" });
        setStatus("PDF siap diedit.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
    window.addEventListener("resize", () => {
      refreshPageMetrics();
      renderItems();
    });
    document.addEventListener("keydown", (event) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
        const item = getSelectedItem();
        if (!item) return;
        event.preventDefault();
        state.clipboardItem = cloneStudioItem(item);
        setStatus("Elemen terpilih disalin. Tekan Ctrl+V untuk menempel.");
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v") {
        if (!state.clipboardItem) return;
        event.preventDefault();
        const pageData = state.previewPages[state.currentPage] || state.previewPages[state.clipboardItem.pageIndex] || state.previewPages[0];
        if (!pageData) return;
        const metrics = getDisplayMetrics(pageData, state.clipboardItem);
        const canvasWidth = pageData.canvas?.width || pageData.width || 1;
        const canvasHeight = pageData.canvas?.height || pageData.height || 1;
        const pasted = cloneStudioItem(state.clipboardItem, {
          pageIndex: state.currentPage,
          canvasX: clamp(metrics.x + 18, 0, Math.max(0, (pageData.displayWidth || pageData.width) - metrics.itemWidth)) * (canvasWidth / Math.max(pageData.displayWidth || pageData.width || 1, 1)),
          canvasY: clamp(metrics.y + 18, 0, Math.max(0, (pageData.displayHeight || pageData.height) - metrics.itemHeight)) * (canvasHeight / Math.max(pageData.displayHeight || pageData.height || 1, 1)),
        });
        syncItemLegacyRatios(pageData, pasted);
        syncItemPdfBox(pageData, pasted);
        addItem(pasted);
        setStatus("Elemen berhasil ditempel. Anda bisa langsung menggeser atau resize lagi.");
      }
    });
    return {
      state,
      addItem,
      removeSelected,
      renderItems,
      getSelectedItem,
      selectItem,
      queuePlacement(factory, message = "Klik area PDF untuk meletakkan elemen tepat di posisi kursor.") {
        state.pendingPlacement = factory;
        setStatus(message);
      },
      updateSelected(update) {
        const item = getSelectedItem();
        if (!item) return;
        Object.assign(item, update);
        renderItems();
      },
    };
  }

  function attachDragBehavior(element, item, pageData, state, renderItems, onSelect) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    let itemWidth = 0;
    let itemHeight = 0;
    element.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".pdf-resize-handle")) return;
      dragging = true;
      element.setPointerCapture(event.pointerId);
      startX = event.clientX;
      startY = event.clientY;
      const metrics = getDisplayMetrics(pageData, item);
      originX = metrics.x;
      originY = metrics.y;
      itemWidth = metrics.itemWidth;
      itemHeight = metrics.itemHeight;
      state.selectedId = item.id;
      if (typeof onSelect === "function") onSelect(state, item);
      element.classList.add("dragging");
    });
    element.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const width = pageData.displayWidth || pageData.width || 1;
      const height = pageData.displayHeight || pageData.height || 1;
      const canvasWidth = pageData.canvas?.width || pageData.width || 1;
      const canvasHeight = pageData.canvas?.height || pageData.height || 1;
      const nextX = clamp(originX + (event.clientX - startX), 0, Math.max(0, width - itemWidth));
      const nextY = clamp(originY + (event.clientY - startY), 0, Math.max(0, height - itemHeight));
      item.canvasX = nextX * (canvasWidth / Math.max(width, 1));
      item.canvasY = nextY * (canvasHeight / Math.max(height, 1));
      syncItemLegacyRatios(pageData, item);
      syncItemPdfBox(pageData, item);
      element.style.left = `${nextX}px`;
      element.style.top = `${nextY}px`;
    });
    const stop = () => {
      if (dragging) renderItems();
      dragging = false;
      element.classList.remove("dragging");
    };
    element.addEventListener("pointerup", stop);
    element.addEventListener("pointercancel", stop);
  }

  function attachResizeBehavior(handle, item, pageData, state, renderItems, onSelect) {
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let originWidth = 0;
    let originHeight = 0;
    let originX = 0;
    let originY = 0;
    handle.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      resizing = true;
      handle.setPointerCapture(event.pointerId);
      startX = event.clientX;
      startY = event.clientY;
      const metrics = getDisplayMetrics(pageData, item);
      originWidth = metrics.itemWidth;
      originHeight = metrics.itemHeight;
      originX = metrics.x;
      originY = metrics.y;
      state.selectedId = item.id;
      if (typeof onSelect === "function") onSelect(state, item);
    });
    handle.addEventListener("pointermove", (event) => {
      if (!resizing) return;
      const width = pageData.displayWidth || pageData.width || 1;
      const height = pageData.displayHeight || pageData.height || 1;
      const canvasWidth = pageData.canvas?.width || pageData.width || 1;
      const canvasHeight = pageData.canvas?.height || pageData.height || 1;
      const nextWidth = clamp(originWidth + (event.clientX - startX), 40, Math.max(40, width - originX));
      const nextHeight = clamp(originHeight + (event.clientY - startY), 24, Math.max(24, height - originY));
      item.canvasWidth = nextWidth * (canvasWidth / Math.max(width, 1));
      item.canvasHeight = nextHeight * (canvasHeight / Math.max(height, 1));
      syncItemLegacyRatios(pageData, item);
      syncItemPdfBox(pageData, item);
      const element = handle.parentElement;
      if (element) {
        element.style.width = `${nextWidth}px`;
        element.style.height = `${nextHeight}px`;
      }
    });
    const stop = () => {
      if (resizing) renderItems();
      resizing = false;
    };
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }

  async function saveOverlayPdf(studio) {
    if (!studio.state.file) throw new Error("Unggah PDF terlebih dahulu.");
    const { PDFDocument, StandardFonts, rgb, degrees } = await ensureLibrary("pdfLib");
    const pdf = await PDFDocument.load(await readAsArrayBuffer(studio.state.file));
    const overlayFont = await pdf.embedFont(StandardFonts.Helvetica);
    studio.state.progress.update(10, "Membuka dokumen untuk disimpan...");
    for (let pageIndex = 0; pageIndex < studio.state.previewPages.length; pageIndex += 1) {
      const pageItems = studio.state.items.filter((item) => item.pageIndex === pageIndex);
      if (!pageItems.length) continue;
      const page = pdf.getPage(pageIndex);
      const previewPage = studio.state.previewPages[pageIndex];
      const pageBox = { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() };
      for (const item of pageItems) {
        const pdfMetrics = getPdfOverlayMetrics(previewPage, pageBox, item);
        if (item.kind === "text") {
          const color = hexToRgbObject(item.color || "#182433");
          const fontSize = Math.max(10, pdfMetrics.fontSize);
          const lines = String(item.text || "").split("\n");
          const lineHeight = fontSize * 1.2;
          const blockHeight = Math.max(lineHeight, lines.length * lineHeight);
          const startY = pdfMetrics.y + ((pdfMetrics.height - blockHeight) / 2) + blockHeight - fontSize;
          lines.forEach((line, index) => {
            const safeLine = String(line || "");
            const textWidth = overlayFont.widthOfTextAtSize(safeLine, fontSize);
            page.drawText(safeLine, {
              x: pdfMetrics.x + Math.max(0, (pdfMetrics.width - textWidth) / 2),
              y: startY - (index * lineHeight),
              size: fontSize,
              font: overlayFont,
              color: rgb(color.r, color.g, color.b),
              rotate: degrees(item.rotation || 0),
              opacity: item.opacity ?? 1,
              maxWidth: pdfMetrics.width,
            });
          });
        } else if (item.kind === "redact") {
          const redactOrigin = getCenteredPdfOrigin(
            pdfMetrics.x + (pdfMetrics.width / 2),
            pdfMetrics.y + (pdfMetrics.height / 2),
            pdfMetrics.width,
            pdfMetrics.height,
            item.rotation || 0,
          );
          if (item.redactStyle === "black" || item.redactStyle === "white") {
            const fill = item.redactStyle === "black" ? rgb(0, 0, 0) : rgb(1, 1, 1);
            page.drawRectangle({
              x: redactOrigin.x,
              y: redactOrigin.y,
              width: pdfMetrics.width,
              height: pdfMetrics.height,
              color: fill,
              rotate: degrees(item.rotation || 0),
              opacity: item.opacity ?? 1,
            });
          } else {
            const patchDataUrl = createRedactionPatch(previewPage.canvas, item);
            const embeddedImage = await embedPdfImageFromDataUrl(pdf, patchDataUrl);
            page.drawImage(embeddedImage, {
              x: redactOrigin.x,
              y: redactOrigin.y,
              width: pdfMetrics.width,
              height: pdfMetrics.height,
              rotate: degrees(item.rotation || 0),
              opacity: item.opacity ?? 1,
            });
          }
        } else {
          const embeddedImage = await embedPdfImageFromDataUrl(pdf, item.dataUrl);
          const fit = fitRect(pdfMetrics.width, pdfMetrics.height, item.assetWidth || embeddedImage.width, item.assetHeight || embeddedImage.height);
          const imageOrigin = getCenteredPdfOrigin(
            pdfMetrics.x + (pdfMetrics.width / 2),
            pdfMetrics.y + (pdfMetrics.height / 2),
            fit.width,
            fit.height,
            item.rotation || 0,
          );
          page.drawImage(embeddedImage, {
            x: imageOrigin.x,
            y: imageOrigin.y,
            width: fit.width,
            height: fit.height,
            rotate: degrees(item.rotation || 0),
            opacity: item.opacity ?? 1,
          });
        }
      }
      studio.state.progress.update(12 + (88 * ((pageIndex + 1) / studio.state.previewPages.length)), `Menyimpan halaman ${pageIndex + 1}...`);
    }
    return new Blob([await pdf.save()], { type: "application/pdf" });
  }

  function getPdfOverlayMetrics(previewPage, pageBox, item) {
    if (Number.isFinite(item.pdfX) && Number.isFinite(item.pdfY) && Number.isFinite(item.pdfWidth) && Number.isFinite(item.pdfHeight)) {
      return {
        x: item.pdfX,
        y: item.pdfY,
        width: item.pdfWidth,
        height: item.pdfHeight,
        fontSize: Math.max(10, ((item.fontSize || 28) * item.pdfHeight) / Math.max(item.canvasHeight || previewPage.canvas?.height || 1, 1)),
      };
    }
    const sourceMetrics = getCanvasItemMetrics(previewPage, item);
    const previewWidth = Math.max(previewPage.canvas?.width || previewPage.width || 1, 1);
    const previewHeight = Math.max(previewPage.canvas?.height || previewPage.height || 1, 1);
    const scaleX = pageBox.width / previewWidth;
    const scaleY = pageBox.height / previewHeight;
    const width = Math.max(1, sourceMetrics.itemWidth * scaleX);
    const height = Math.max(1, sourceMetrics.itemHeight * scaleY);
    const x = sourceMetrics.x * scaleX;
    const y = pageBox.height - ((sourceMetrics.y + sourceMetrics.itemHeight) * scaleY);
    return {
      x,
      y,
      width,
      height,
      fontSize: Math.max(10, (item.fontSize || 28) * scaleY),
    };
  }

  async function embedPdfImageFromDataUrl(pdf, dataUrl) {
    const normalizedDataUrl = await normalizeImageDataUrlForPdf(dataUrl);
    const bytes = dataUrlToUint8Array(normalizedDataUrl);
    if (/^data:image\/png/i.test(normalizedDataUrl)) return pdf.embedPng(bytes);
    if (/^data:image\/jpe?g/i.test(normalizedDataUrl)) return pdf.embedJpg(bytes);
    return pdf.embedPng(bytes);
  }

  async function normalizeImageDataUrlForPdf(dataUrl) {
    if (/^data:image\/(png|jpe?g);/i.test(dataUrl)) return dataUrl;
    const image = await loadImageFromDataUrl(dataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width || 1;
    canvas.height = image.naturalHeight || image.height || 1;
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const pngBlob = await canvasToBlob(canvas, "image/png");
    return blobToDataUrl(pngBlob);
  }

  function measureCanvasTextWidth(text, fontSize, fontFamily = "Helvetica, Arial, sans-serif", fontWeight = "700") {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    return context.measureText(String(text || "")).width;
  }

  function createWatermarkTextDataUrl(text, options = {}) {
    const size = Number(options.size) || 120;
    const color = options.color || "#d3541e";
    const content = String(text || "WATERMARK");
    const paddingX = Math.max(24, Math.round(size * 0.35));
    const paddingY = Math.max(18, Math.round(size * 0.25));
    const textWidth = Math.ceil(measureCanvasTextWidth(content, size, "Helvetica, Arial, sans-serif", "700"));
    const textHeight = Math.ceil(size * 1.2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, textWidth + (paddingX * 2));
    canvas.height = Math.max(1, textHeight + (paddingY * 2));
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = `700 ${size}px Helvetica, Arial, sans-serif`;
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(content, canvas.width / 2, canvas.height / 2);
    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: canvas.width,
      height: canvas.height,
    };
  }

  function getWatermarkLayout(pageWidth, pageHeight, options = {}) {
    const size = Number(options.size) || 120;
    const assetWidth = options.assetWidth || 1;
    const assetHeight = options.assetHeight || 1;
    const drawWidth = options.mode === "image" ? size * 1.7 : Math.max(size * 1.9, assetWidth);
    const drawHeight = drawWidth / Math.max(assetWidth / assetHeight, 0.01);
    return {
      centerX: pageWidth / 2,
      centerY: pageHeight / 2,
      x: (pageWidth - drawWidth) / 2,
      y: (pageHeight - drawHeight) / 2,
      width: drawWidth,
      height: drawHeight,
    };
  }

  function getRotatedBoundingBox(width, height, rotationDegrees = 0) {
    const radians = (Number(rotationDegrees) || 0) * (Math.PI / 180);
    const corners = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: 0, y: height },
      { x: width, y: height },
    ].map((point) => ({
      x: (point.x * Math.cos(radians)) - (point.y * Math.sin(radians)),
      y: (point.x * Math.sin(radians)) + (point.y * Math.cos(radians)),
    }));
    const xs = corners.map((point) => point.x);
    const ys = corners.map((point) => point.y);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  }

  function getCenteredPdfOrigin(centerX, centerY, width, height, rotationDegrees = 0) {
    const box = getRotatedBoundingBox(width, height, rotationDegrees);
    return {
      x: centerX - ((box.minX + box.maxX) / 2),
      y: centerY - ((box.minY + box.maxY) / 2),
    };
  }

  function getCenteredPreviewOrigin(centerX, centerY, width, height, rotationDegrees = 0) {
    const box = getRotatedBoundingBox(width, height, rotationDegrees);
    return {
      left: centerX - ((box.minX + box.maxX) / 2),
      top: centerY - ((box.minY + box.maxY) / 2),
    };
  }

  function createRedactionPatch(canvas, item) {
    const patch = document.createElement("canvas");
    const pageData = { canvas, width: canvas.width, height: canvas.height };
    const metrics = getCanvasItemMetrics(pageData, item);
    const sourceX = Math.round(metrics.x);
    const sourceY = Math.round(metrics.y);
    const sourceWidth = Math.max(12, Math.round(metrics.itemWidth));
    const sourceHeight = Math.max(12, Math.round(metrics.itemHeight));
    patch.width = sourceWidth;
    patch.height = sourceHeight;
    const context = patch.getContext("2d");
    const source = document.createElement("canvas");
    source.width = sourceWidth;
    source.height = sourceHeight;
    const sourceContext = source.getContext("2d");
    sourceContext.drawImage(canvas, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, patch.width, patch.height);
    context.drawImage(source, 0, 0);
    if (item.redactStyle === "blur") {
      context.filter = "blur(8px)";
      context.drawImage(source, 0, 0);
      context.filter = "none";
      context.globalAlpha = 0.28;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, patch.width, patch.height);
    }
    if (item.redactStyle === "glitch") {
      const slices = 8;
      for (let index = 0; index < slices; index += 1) {
        const y = Math.floor((patch.height / slices) * index);
        const height = Math.max(6, Math.floor(patch.height / slices));
        const offset = (index % 2 === 0 ? -1 : 1) * Math.floor(Math.random() * 14);
        const strip = context.getImageData(0, y, patch.width, Math.min(height, patch.height - y));
        context.putImageData(strip, offset, y);
      }
      context.globalAlpha = 0.22;
      context.fillStyle = "#111827";
      context.fillRect(0, 0, patch.width, patch.height);
    }
    return patch.toDataURL("image/png");
  }

  async function renderEditedPageCanvas(previewPage, pageItems) {
    const composed = document.createElement("canvas");
    composed.width = previewPage.canvas.width;
    composed.height = previewPage.canvas.height;
    const context = composed.getContext("2d");
    context.drawImage(previewPage.canvas, 0, 0);
    const pageMetrics = {
      ...previewPage,
      displayWidth: previewPage.canvas.width,
      displayHeight: previewPage.canvas.height,
    };
    for (const item of pageItems) {
      const metrics = getDisplayMetrics(pageMetrics, item);
      const x = Math.round(metrics.x);
      const y = Math.round(metrics.y);
      const width = Math.max(1, Math.round(metrics.itemWidth));
      const height = Math.max(1, Math.round(metrics.itemHeight));
      context.save();
      context.globalAlpha = item.opacity ?? 1;
      context.translate(x + (width / 2), y + (height / 2));
      context.rotate(((item.rotation || 0) * Math.PI) / 180);
      if (item.kind === "text") {
        const fontSize = Math.max(12, Math.round(item.fontSize || 28));
        context.fillStyle = item.color || "#182433";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = `${fontSize}px Aptos, Segoe UI, sans-serif`;
        const lines = String(item.text || "").split("\n");
        const lineHeight = fontSize * 1.2;
        lines.forEach((line, index) => {
          const baseline = ((index - ((lines.length - 1) / 2)) * lineHeight);
          context.fillText(line, 0, baseline, width);
        });
      } else if (item.kind === "redact") {
        if (item.redactStyle === "black") {
          context.fillStyle = "#000000";
          context.fillRect(-(width / 2), -(height / 2), width, height);
        } else if (item.redactStyle === "white") {
          context.fillStyle = "#ffffff";
          context.fillRect(-(width / 2), -(height / 2), width, height);
        } else {
          const patch = await loadImageFromDataUrl(createRedactionPatch(previewPage.canvas, item));
          context.drawImage(patch, -(width / 2), -(height / 2), width, height);
        }
      } else {
        const image = await loadImageFromDataUrl(item.dataUrl);
        const fit = fitRect(width, height, item.assetWidth || image.naturalWidth, item.assetHeight || image.naturalHeight);
        context.drawImage(image, -(width / 2) + fit.x, -(height / 2) + fit.y, fit.width, fit.height);
      }
      context.restore();
    }
    return composed;
  }

  function createStudioInspector(studio, options = {}) {
    const inspector = document.createElement("div");
    inspector.className = "result-card";
    inspector.innerHTML = `
      <h3>${options.title || "Elemen Terpilih"}</h3>
      <div class="tool-form-grid compact-grid">
        <label class="tool-field"><span class="tool-label">X</span><input class="tool-input" type="range" min="0" max="100" value="0" id="studio-x"></label>
        <label class="tool-field"><span class="tool-label">Y</span><input class="tool-input" type="range" min="0" max="100" value="0" id="studio-y"></label>
        <label class="tool-field"><span class="tool-label">Lebar</span><input class="tool-input" type="range" min="40" max="520" value="140" id="studio-width"></label>
        <label class="tool-field"><span class="tool-label">Tinggi</span><input class="tool-input" type="range" min="24" max="360" value="60" id="studio-height"></label>
        <label class="tool-field"><span class="tool-label">Rotasi</span><input class="tool-input" type="range" min="-180" max="180" value="0" id="studio-rotation"></label>
        <label class="tool-field"><span class="tool-label">Opacity</span><input class="tool-input" type="range" min="0.1" max="1" step="0.05" value="1" id="studio-opacity"></label>
      </div>
      <div class="action-row"><button class="button secondary-button" type="button" id="studio-delete">Hapus elemen</button></div>
    `;
    ui.extra.prepend(inspector);
    const sync = () => {
      const item = studio.getSelectedItem();
      inspector.classList.toggle("is-disabled", !item);
      inspector.querySelectorAll("input").forEach((element) => { element.disabled = !item; });
      if (!item) return;
      const page = studio.state.previewPages[item.pageIndex];
      const metrics = getDisplayMetrics(page, item);
      inspector.querySelector("#studio-x").max = Math.round(page.displayWidth || page.width);
      inspector.querySelector("#studio-y").max = Math.round(page.displayHeight || page.height);
      inspector.querySelector("#studio-x").value = Math.round(metrics.x);
      inspector.querySelector("#studio-y").value = Math.round(metrics.y);
      inspector.querySelector("#studio-width").value = Math.round(metrics.itemWidth);
      inspector.querySelector("#studio-height").value = Math.round(metrics.itemHeight);
      inspector.querySelector("#studio-rotation").value = Math.round(item.rotation || 0);
      inspector.querySelector("#studio-opacity").value = item.opacity ?? 1;
    };
    ["studio-x", "studio-y", "studio-width", "studio-height", "studio-rotation", "studio-opacity"].forEach((id) => {
      inspector.querySelector(`#${id}`).addEventListener("input", () => {
        const item = studio.getSelectedItem();
        if (!item) return;
        const page = studio.state.previewPages[item.pageIndex];
        const pageWidth = page.displayWidth || page.width || 1;
        const pageHeight = page.displayHeight || page.height || 1;
        const canvasWidth = page.canvas?.width || page.width || 1;
        const canvasHeight = page.canvas?.height || page.height || 1;
        item.canvasX = Number(inspector.querySelector("#studio-x").value) * (canvasWidth / Math.max(pageWidth, 1));
        item.canvasY = Number(inspector.querySelector("#studio-y").value) * (canvasHeight / Math.max(pageHeight, 1));
        item.canvasWidth = Number(inspector.querySelector("#studio-width").value) * (canvasWidth / Math.max(pageWidth, 1));
        item.canvasHeight = Number(inspector.querySelector("#studio-height").value) * (canvasHeight / Math.max(pageHeight, 1));
        syncItemLegacyRatios(page, item);
        syncItemPdfBox(page, item);
        item.rotation = Number(inspector.querySelector("#studio-rotation").value);
        item.opacity = Number(inspector.querySelector("#studio-opacity").value);
        studio.renderItems();
        sync();
      });
    });
    inspector.querySelector("#studio-delete").addEventListener("click", () => {
      studio.removeSelected();
      sync();
      setStatus("Elemen terpilih dihapus dari halaman.");
    });
    studio.state.onSelectionChange = sync;
    return { inspector, sync };
  }

  function buildDefaultStudioItem(overrides = {}) {
    return {
      id: `item-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      pageIndex: overrides.pageIndex ?? 0,
      x: overrides.x ?? 48,
      y: overrides.y ?? 56,
      width: overrides.width ?? 180,
      height: overrides.height ?? 80,
      opacity: overrides.opacity ?? 1,
      rotation: overrides.rotation ?? 0,
      ...overrides,
    };
  }

  function renderDigitalSignaturePdf() {
    const studio = createPdfStudio({
      inputId: "signature-pdf-file",
      listId: "signature-pdf-list",
      uploadLabel: "Unggah PDF untuk tanda tangan",
      uploadNote: "Setelah PDF diunggah, halaman preview langsung tampil dan area editor siap dipakai.",
      modeFields: `
        <label class="tool-field full"><span class="tool-label">Teks tanda tangan</span><input class="tool-input" id="signature-text" type="text" placeholder="Nama lengkap atau paraf"></label>
        <label class="tool-field full"><span class="tool-label">Foto tanda tangan</span><input class="tool-input" id="signature-image" type="file" accept="image/*"></label>
        <label class="tool-field full"><span class="tool-label">Canvas tanda tangan</span><canvas id="signature-pad" class="signature-pad-canvas" width="700" height="220"></canvas></label>
      `,
      actions: `
        <button class="button button-primary" id="signature-add-text" type="button">Tambah Tanda Tangan Ketik</button>
        <button class="button secondary-button" id="signature-add-draw" type="button">Tambah Hasil Draw</button>
        <button class="button secondary-button" id="signature-save" type="button">Save PDF</button>
      `,
      progressTitle: "Progress Digital Signature",
    });
    const inspector = createStudioInspector(studio);
    const pad = document.querySelector("#signature-pad");
    const padContext = pad.getContext("2d");
    padContext.lineWidth = 3.2;
    padContext.lineCap = "round";
    padContext.strokeStyle = "#182433";
    let drawing = false;
    pad.addEventListener("pointerdown", (event) => {
      drawing = true;
      padContext.beginPath();
      const rect = pad.getBoundingClientRect();
      padContext.moveTo((event.clientX - rect.left) * (pad.width / rect.width), (event.clientY - rect.top) * (pad.height / rect.height));
    });
    pad.addEventListener("pointermove", (event) => {
      if (!drawing) return;
      const rect = pad.getBoundingClientRect();
      padContext.lineTo((event.clientX - rect.left) * (pad.width / rect.width), (event.clientY - rect.top) * (pad.height / rect.height));
      padContext.stroke();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((name) => pad.addEventListener(name, () => { drawing = false; }));
    document.querySelector("#signature-add-text").addEventListener("click", () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const text = document.querySelector("#signature-text").value.trim();
      if (!text) return setStatus("Isi teks tanda tangan terlebih dahulu.", "warn");
      const asset = makeSignatureAsset(text, { size: 54, color: "#182433" });
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl: asset.dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 220,
        height: Math.max(72, 220 * (asset.height / Math.max(asset.width, 1))),
      }), "Klik posisi tanda tangan di preview PDF.");
    });
    document.querySelector("#signature-image").addEventListener("change", async (event) => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const file = event.target.files[0];
      if (!file) return;
      const dataUrl = await imageFileToDataUrl(file);
      const asset = await createSignatureAssetFromDataUrl(dataUrl, { padding: 14, whiteThreshold: 250 });
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl: asset.dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 200,
        height: Math.max(72, 200 * (asset.height / Math.max(asset.width, 1))),
      }), "Klik posisi foto tanda tangan di preview PDF.");
    });
    document.querySelector("#signature-add-draw").addEventListener("click", () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      if (!canvasHasVisibleInk(pad)) return setStatus("Buat tanda tangan draw terlebih dahulu.", "warn");
      const asset = createSignatureAssetFromCanvas(pad, { padding: 18, whiteThreshold: 250 });
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl: asset.dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 220,
        height: Math.max(72, 220 * (asset.height / Math.max(asset.width, 1))),
      }), "Klik posisi hasil draw di preview PDF.");
    });
    document.querySelector("#signature-save").addEventListener("click", async () => {
      try {
        studio.state.progress.update(4, "Menyiapkan PDF final...");
        const blob = await saveOverlayPdf(studio);
        downloadBlob(blob, "corechiper-signed.pdf");
        studio.state.progress.update(100, "PDF bertanda tangan siap diunduh.");
        setStatus("PDF berhasil diberi tanda tangan digital.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
    studio.state.progress.update(0, "Unggah PDF, lalu pilih jenis tanda tangan yang ingin dipasang.");
  }

  function renderWatermarkPdf() {
    ui.workspace.innerHTML = createGenericFileShell({
      inputId: "watermark-file",
      listId: "watermark-list",
      label: "Pilih file PDF",
      accept: ".pdf,application/pdf",
      note: "Watermark akan diterapkan ke semua halaman PDF.",
      preview: true,
      previewClass: "document-preview",
      previewText: "Preview watermark akan tampil pada halaman pertama PDF.",
      fields: `
        <label class="tool-field full"><span class="tool-label">Mode watermark</span><select class="tool-select" id="watermark-mode"><option value="text">Teks</option><option value="image">Gambar</option></select></label>
        <label class="tool-field full"><span class="tool-label">Teks watermark</span><input class="tool-input" id="watermark-text" type="text" value="CONFIDENTIAL"></label>
        <label class="tool-field full"><span class="tool-label">Gambar watermark</span><input class="tool-input" id="watermark-image" type="file" accept="image/*"></label>
        <label class="tool-field"><span class="tool-label">Ukuran</span><input class="tool-input" id="watermark-size" type="range" min="40" max="260" value="120"></label>
        <label class="tool-field"><span class="tool-label">Opacity</span><input class="tool-input" id="watermark-opacity" type="range" min="0.1" max="1" step="0.05" value="0.24"></label>
        <label class="tool-field"><span class="tool-label">Rotasi</span><input class="tool-input" id="watermark-rotation" type="range" min="-180" max="180" value="325"></label>
        <label class="tool-field"><span class="tool-label">Warna teks</span><input class="tool-input" id="watermark-color" type="color" value="#d3541e"></label>
      `,
      actions: `<button class="button button-primary" id="watermark-run" type="button">Save Watermark PDF</button>`,
    });
    const input = document.querySelector("#watermark-file");
    const list = document.querySelector("#watermark-list");
    const preview = document.querySelector("#tool-preview");
    const progress = createProgressCard("Progress Watermark PDF");
    const getWatermarkOptions = async () => {
      const mode = document.querySelector("#watermark-mode").value;
      const size = Number(document.querySelector("#watermark-size").value);
      const opacity = Number(document.querySelector("#watermark-opacity").value);
      const rotation = Number(document.querySelector("#watermark-rotation").value);
      const color = document.querySelector("#watermark-color").value;
      const text = document.querySelector("#watermark-text").value || "WATERMARK";
      const imageFile = document.querySelector("#watermark-image").files[0];
      let imageDataUrl = null;
      let assetWidth = 0;
      let assetHeight = 0;
      if (mode === "image" && imageFile) {
        imageDataUrl = await imageFileToDataUrl(imageFile);
        const asset = await getImageDimensionsFromDataUrl(imageDataUrl);
        assetWidth = asset.width;
        assetHeight = asset.height;
      } else if (mode === "text") {
        const watermarkAsset = createWatermarkTextDataUrl(text, { size, color });
        imageDataUrl = watermarkAsset.dataUrl;
        assetWidth = watermarkAsset.width;
        assetHeight = watermarkAsset.height;
      }
      return {
        mode,
        size,
        opacity,
        rotation,
        color,
        text,
        imageFile,
        imageDataUrl,
        assetWidth,
        assetHeight,
      };
    };
    const refreshPreview = async () => {
      const file = input.files[0];
      if (!file) return;
      const pdfjsLib = await ensureLibrary("pdfjs");
      const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      const options = await getWatermarkOptions();
      if (options.imageDataUrl) {
        const layout = getWatermarkLayout(canvas.width, canvas.height, options);
        const previewOrigin = getCenteredPdfOrigin(layout.centerX, layout.centerY, layout.width, layout.height, options.rotation);
        const watermarkImage = await loadImageFromDataUrl(options.imageDataUrl);
        context.save();
        context.globalAlpha = options.opacity;
        context.translate(previewOrigin.x, previewOrigin.y);
        context.rotate((options.rotation * Math.PI) / 180);
        context.drawImage(watermarkImage, 0, 0, layout.width, layout.height);
        context.restore();
      }
      preview.innerHTML = "";
      preview.appendChild(canvas);
    };
    input.addEventListener("change", async () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      if (input.files[0]) await refreshPreview();
    });
    ["#watermark-mode", "#watermark-text", "#watermark-size", "#watermark-opacity", "#watermark-rotation", "#watermark-color"].forEach((selector) => {
      document.querySelector(selector).addEventListener("input", async () => { if (input.files[0]) await refreshPreview(); });
    });
    document.querySelector("#watermark-image").addEventListener("change", refreshPreview);
    document.querySelector("#watermark-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      try {
        progress.update(8, "Membuka PDF untuk watermark...");
        const { PDFDocument, degrees } = await ensureLibrary("pdfLib");
        const pdf = await PDFDocument.load(await readAsArrayBuffer(file));
        const options = await getWatermarkOptions();
        const image = options.imageDataUrl ? await embedPdfImageFromDataUrl(pdf, options.imageDataUrl) : null;
        pdf.getPages().forEach((page, index) => {
          const { width, height } = page.getSize();
          const layout = getWatermarkLayout(width, height, options);
          if (image) {
            const origin = getCenteredPdfOrigin(layout.centerX, layout.centerY, layout.width, layout.height, options.rotation);
            page.drawImage(image, {
              x: origin.x,
              y: origin.y,
              width: layout.width,
              height: layout.height,
              opacity: options.opacity,
              rotate: degrees(options.rotation),
            });
          }
          progress.update(percentLabel(index + 1, pdf.getPageCount()), `Menerapkan watermark ke halaman ${index + 1}...`);
        });
        downloadBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "corechiper-watermark.pdf");
        progress.update(100, "Watermark selesai diterapkan.");
        setStatus("Watermark PDF berhasil disimpan.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
  }

  function renderRotatePdf() {
    ui.workspace.innerHTML = createGenericFileShell({
      inputId: "rotate-file",
      listId: "rotate-list",
      label: "Pilih file PDF",
      accept: ".pdf,application/pdf",
      note: "Anda bisa memutar semua halaman atau hanya halaman tertentu.",
      preview: true,
      previewText: "Preview halaman pertama akan ikut berputar.",
      fields: `
        <label class="tool-field"><span class="tool-label">Derajat</span><select class="tool-select" id="rotate-angle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>
        <label class="tool-field"><span class="tool-label">Halaman</span><input class="tool-input" id="rotate-pages" type="text" placeholder="Kosongkan untuk semua halaman"></label>
      `,
      actions: `<button class="button button-primary" id="rotate-run" type="button">Rotate PDF</button>`,
    });
    const input = document.querySelector("#rotate-file");
    const list = document.querySelector("#rotate-list");
    const preview = document.querySelector("#tool-preview");
    const progress = createProgressCard("Progress Rotate PDF");
    const renderPreview = async () => {
      const file = input.files[0];
      if (!file) return;
      const pdfjsLib = await ensureLibrary("pdfjs");
      const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      canvas.style.transform = `rotate(${document.querySelector("#rotate-angle").value}deg)`;
      preview.innerHTML = "";
      preview.appendChild(canvas);
    };
    input.addEventListener("change", async () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      await renderPreview();
    });
    document.querySelector("#rotate-angle").addEventListener("change", renderPreview);
    document.querySelector("#rotate-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      try {
        const { PDFDocument, degrees } = await ensureLibrary("pdfLib");
        const pdf = await PDFDocument.load(await readAsArrayBuffer(file));
        const pages = document.querySelector("#rotate-pages").value.trim()
          ? parseRanges(document.querySelector("#rotate-pages").value, pdf.getPageCount()).flat()
          : pdf.getPageIndices().map((pageIndex) => pageIndex + 1);
        pages.forEach((pageNumber, index) => {
          pdf.getPage(pageNumber - 1).setRotation(degrees(Number(document.querySelector("#rotate-angle").value)));
          progress.update(percentLabel(index + 1, pages.length), `Memutar halaman ${pageNumber}...`);
        });
        downloadBlob(new Blob([await pdf.save()], { type: "application/pdf" }), "corechiper-rotated.pdf");
        progress.update(100, "Rotasi PDF selesai.");
        setStatus("Rotasi PDF berhasil disimpan.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
  }

  function renderPdfRedactor() {
    const studio = createPdfStudio({
      inputId: "redactor-file",
      listId: "redactor-list",
      uploadLabel: "Unggah PDF untuk disensor",
      uploadNote: "Tambahkan kotak sensor, lalu drag dan sesuaikan ukurannya sebelum save.",
      modeFields: `
        <label class="tool-field"><span class="tool-label">Gaya sensor</span><select class="tool-select" id="redact-style"><option value="black">Dihitamkan</option><option value="white">Diputihkan</option><option value="blur">Blur</option><option value="glitch">Glitch</option></select></label>
        <label class="tool-field"><span class="tool-label">Lebar awal</span><input class="tool-input" id="redact-width" type="number" min="60" max="420" value="180"></label>
        <label class="tool-field"><span class="tool-label">Tinggi awal</span><input class="tool-input" id="redact-height" type="number" min="24" max="220" value="54"></label>
      `,
      actions: `
        <button class="button button-primary" id="redact-add" type="button">Tambah Area Sensor</button>
        <button class="button secondary-button" id="redact-save" type="button">Save Redacted PDF</button>
      `,
      progressTitle: "Progress PDF Redactor",
    });
    const inspector = createStudioInspector(studio, { title: "Area Sensor Terpilih" });
    document.querySelector("#redact-add").addEventListener("click", () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const redactStyle = document.querySelector("#redact-style").value;
      const width = Number(document.querySelector("#redact-width").value);
      const height = Number(document.querySelector("#redact-height").value);
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "redact",
        redactStyle,
        width,
        height,
      }), "Klik area PDF untuk menaruh kotak sensor di posisi kursor.");
    });
    document.querySelector("#redact-save").addEventListener("click", async () => {
      try {
        const blob = await saveOverlayPdf(studio);
        downloadBlob(blob, "corechiper-redacted.pdf");
        studio.state.progress.update(100, "PDF sensor selesai dibuat.");
        setStatus("PDF redactor selesai diproses.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
  }

  function renderSmartPdfEditor() {
    const studio = createPdfStudio({
      inputId: "smart-pdf-file",
      listId: "smart-pdf-list",
      uploadLabel: "Unggah PDF untuk diedit",
      uploadNote: "Mini Canva untuk PDF: tambah teks, gambar, draw, dan tanda tangan, lalu drag sesuai posisi.",
      previewToolbar: `
        <div class="smart-toolbar">
          <div class="smart-toolbar-group">
            <span class="smart-toolbar-label">Tambah</span>
            <button class="toolbar-btn primary" id="smart-add-text" type="button">Text</button>
            <button class="toolbar-btn" id="smart-add-image" type="button">Image</button>
            <button class="toolbar-btn" id="smart-add-draw" type="button">Draw</button>
            <button class="toolbar-btn" id="smart-add-sign" type="button">Signature</button>
          </div>
          <div class="smart-toolbar-group">
            <span class="smart-toolbar-label">Edit Teks</span>
            <input class="tool-input toolbar-input" id="smart-toolbar-text" type="text" placeholder="Edit teks terpilih">
            <input class="tool-input toolbar-input toolbar-number" id="smart-toolbar-font-size" type="number" min="14" max="120" value="28">
            <input class="tool-input toolbar-input toolbar-color" id="smart-toolbar-text-color" type="color" value="#182433">
          </div>
          <div class="smart-toolbar-group">
            <button class="toolbar-btn success" id="smart-save" type="button">Save PDF</button>
          </div>
        </div>
      `,
      modeFields: `
        <label class="tool-field full"><span class="tool-label">Teks baru</span><input class="tool-input" id="smart-text" type="text" placeholder="Tulis teks yang ingin ditambahkan"></label>
        <label class="tool-field"><span class="tool-label">Ukuran font</span><input class="tool-input" id="smart-font-size" type="number" min="14" max="96" value="28"></label>
        <label class="tool-field"><span class="tool-label">Warna teks</span><input class="tool-input" id="smart-text-color" type="color" value="#182433"></label>
        <label class="tool-field full"><span class="tool-label">Gambar</span><input class="tool-input" id="smart-image" type="file" accept="image/*"></label>
        <label class="tool-field full"><span class="tool-label">Tanda tangan ketik</span><input class="tool-input" id="smart-signature" type="text" placeholder="Nama atau paraf"></label>
        <label class="tool-field full"><span class="tool-label">Canvas draw</span><canvas id="smart-pad" class="signature-pad-canvas" width="700" height="220"></canvas></label>
      `,
      actions: `
        <button class="button button-primary" id="smart-add-text-side" type="button">Tambah Text</button>
        <button class="button secondary-button" id="smart-add-image-side" type="button">Tambah Image</button>
        <button class="button secondary-button" id="smart-add-draw-side" type="button">Tambah Draw</button>
        <button class="button secondary-button" id="smart-add-sign-side" type="button">Tambah Signature</button>
      `,
      progressTitle: "Progress Smart PDF Editor",
    });
    const inspector = createStudioInspector(studio, { title: "Elemen Smart Editor" });
    const toolbarText = document.querySelector("#smart-toolbar-text");
    const toolbarFontSize = document.querySelector("#smart-toolbar-font-size");
    const toolbarColor = document.querySelector("#smart-toolbar-text-color");
    const pad = document.querySelector("#smart-pad");
    const ctx = pad.getContext("2d");
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#182433";
    let drawing = false;
    pad.addEventListener("pointerdown", (event) => {
      drawing = true;
      const rect = pad.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo((event.clientX - rect.left) * (pad.width / rect.width), (event.clientY - rect.top) * (pad.height / rect.height));
    });
    pad.addEventListener("pointermove", (event) => {
      if (!drawing) return;
      const rect = pad.getBoundingClientRect();
      ctx.lineTo((event.clientX - rect.left) * (pad.width / rect.width), (event.clientY - rect.top) * (pad.height / rect.height));
      ctx.stroke();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((name) => pad.addEventListener(name, () => { drawing = false; }));
    const queueTextPlacement = () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const text = (toolbarText.value || document.querySelector("#smart-text").value).trim();
      if (!text) return setStatus("Isi teks terlebih dahulu.", "warn");
      const color = toolbarColor.value || document.querySelector("#smart-text-color").value;
      const fontSize = Number(toolbarFontSize.value || document.querySelector("#smart-font-size").value);
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "text",
        text,
        color,
        fontSize,
        width: 260,
        height: 80,
      }), "Klik posisi teks di preview PDF.");
    };
    const queueImagePlacement = async () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const file = document.querySelector("#smart-image").files[0];
      if (!file) return setStatus("Pilih gambar terlebih dahulu.", "warn");
      const dataUrl = await imageFileToDataUrl(file);
      const asset = await getImageDimensionsFromDataUrl(dataUrl);
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 190,
        height: 120,
      }), "Klik posisi gambar di preview PDF.");
    };
    const queueDrawPlacement = () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      if (!canvasHasVisibleInk(pad)) return setStatus("Buat hasil draw terlebih dahulu.", "warn");
      const asset = createSignatureAssetFromCanvas(pad, { padding: 18, whiteThreshold: 250 });
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl: asset.dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 240,
        height: Math.max(80, 240 * (asset.height / Math.max(asset.width, 1))),
      }), "Klik posisi hasil draw di preview PDF.");
    };
    const queueSignaturePlacement = () => {
      if (!studio.state.previewPages.length) return setStatus("Unggah PDF terlebih dahulu.", "warn");
      const text = document.querySelector("#smart-signature").value.trim();
      if (!text) return setStatus("Isi tanda tangan ketik terlebih dahulu.", "warn");
      const asset = makeSignatureAsset(text, { size: 50, color: "#0f172a" });
      studio.queuePlacement(({ pageIndex, x, y }) => buildDefaultStudioItem({
        pageIndex,
        x,
        y,
        kind: "image",
        dataUrl: asset.dataUrl,
        assetWidth: asset.width,
        assetHeight: asset.height,
        width: 220,
        height: Math.max(72, 220 * (asset.height / Math.max(asset.width, 1))),
      }), "Klik posisi signature di preview PDF.");
    };
    ["#smart-add-text", "#smart-add-text-side"].forEach((selector) => document.querySelector(selector).addEventListener("click", queueTextPlacement));
    ["#smart-add-image", "#smart-add-image-side"].forEach((selector) => document.querySelector(selector).addEventListener("click", () => { queueImagePlacement().catch((error) => setStatus(error.message, "error")); }));
    ["#smart-add-draw", "#smart-add-draw-side"].forEach((selector) => document.querySelector(selector).addEventListener("click", queueDrawPlacement));
    ["#smart-add-sign", "#smart-add-sign-side"].forEach((selector) => document.querySelector(selector).addEventListener("click", queueSignaturePlacement));
    const syncToolbar = () => {
      const item = studio.getSelectedItem();
      const isText = item?.kind === "text";
      toolbarText.disabled = !isText;
      toolbarFontSize.disabled = !isText;
      toolbarColor.disabled = !isText;
      if (!isText) return;
      toolbarText.value = item.text || "";
      toolbarFontSize.value = item.fontSize || 28;
      toolbarColor.value = item.color || "#182433";
    };
    studio.state.onSelectionChange = (item) => {
      inspector.sync();
      syncToolbar(item);
    };
    [toolbarText, toolbarFontSize, toolbarColor].forEach((field) => {
      field.addEventListener("input", () => {
        const item = studio.getSelectedItem();
        if (!item || item.kind !== "text") return;
        item.text = toolbarText.value;
        item.fontSize = Number(toolbarFontSize.value);
        item.color = toolbarColor.value;
        studio.renderItems();
      });
    });
    syncToolbar();
    document.querySelector("#smart-save").addEventListener("click", async () => {
      try {
        const blob = await saveOverlayPdf(studio);
        downloadBlob(blob, "corechiper-smart-pdf.pdf");
        studio.state.progress.update(100, "Smart PDF Editor selesai menyimpan.");
        setStatus("Smart PDF Editor berhasil menyimpan perubahan.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
  }

  function renderLockPdf() {
    ui.workspace.innerHTML = createGenericFileShell({
      inputId: "lock-file",
      listId: "lock-list",
      label: "Pilih file PDF",
      accept: ".pdf,application/pdf",
      note: "Gunakan mode lock untuk menambahkan password, atau unlock untuk membuat salinan tanpa password.",
      preview: true,
      previewText: "Preview halaman pertama PDF tampil di sini.",
      fields: `
        <label class="tool-field"><span class="tool-label">Mode</span><select class="tool-select" id="lock-mode"><option value="lock">Lock PDF</option><option value="unlock">Unlock PDF</option></select></label>
        <label class="tool-field"><span class="tool-label">Password user</span><input class="tool-input" id="lock-password" type="password" placeholder="Masukkan password"></label>
        <label class="tool-field"><span class="tool-label">Owner password</span><input class="tool-input" id="lock-owner" type="password" placeholder="Opsional untuk lock"></label>
      `,
      actions: `<button class="button button-primary" id="lock-run" type="button">Proses PDF</button>`,
    });
    const input = document.querySelector("#lock-file");
    const list = document.querySelector("#lock-list");
    const preview = document.querySelector("#tool-preview");
    const progress = createProgressCard("Progress Lock / Unlock PDF");
    const previewFirstPage = async () => {
      const file = input.files[0];
      if (!file) return;
      const pdfjsLib = await ensureLibrary("pdfjs");
      const password = document.querySelector("#lock-mode").value === "unlock" ? document.querySelector("#lock-password").value : undefined;
      const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file), password }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      preview.innerHTML = "";
      preview.appendChild(canvas);
    };
    input.addEventListener("change", async () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      try { await previewFirstPage(); } catch (error) { setStatus("Preview menunggu password yang tepat untuk dibuka.", "warn"); }
    });
    document.querySelector("#lock-mode").addEventListener("change", previewFirstPage);
    document.querySelector("#lock-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih PDF terlebih dahulu.", "warn");
      const mode = document.querySelector("#lock-mode").value;
      const userPassword = document.querySelector("#lock-password").value;
      if (!userPassword) return setStatus("Isi password terlebih dahulu.", "warn");
      try {
        const pdfjsLib = await ensureLibrary("pdfjs");
        const { jsPDF } = (await ensureLibrary("jspdf")).jsPDF ? (await ensureLibrary("jspdf")) : window.jspdf;
        const pdf = await pdfjsLib.getDocument({ data: await readAsArrayBuffer(file), password: mode === "unlock" ? userPassword : undefined }).promise;
        const output = new jsPDF({
          unit: "pt",
          format: "a4",
          orientation: "portrait",
          encryption: mode === "lock" ? {
            userPassword,
            ownerPassword: document.querySelector("#lock-owner").value || userPassword,
            userPermissions: ["print"],
          } : undefined,
        });
        for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
          const page = await pdf.getPage(pageIndex);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: context, viewport }).promise;
          const img = canvas.toDataURL("image/jpeg", 0.96);
          if (pageIndex > 1) output.addPage();
          output.addImage(img, "JPEG", 18, 18, 559, 806);
          progress.update(percentLabel(pageIndex, pdf.numPages), `${mode === "lock" ? "Mengunci" : "Membuka"} halaman ${pageIndex}...`);
        }
        output.save(mode === "lock" ? "corechiper-locked.pdf" : "corechiper-unlocked.pdf");
        progress.update(100, "Proses lock / unlock selesai.");
        setStatus(mode === "lock" ? "PDF berhasil dibuat dalam versi terkunci." : "Salinan PDF tanpa password berhasil dibuat.");
      } catch (error) {
        setStatus("Gagal memproses lock / unlock PDF. Periksa password atau file sumber.", "error");
      }
    });
  }

  function renderQrScanner() {
    ui.workspace.innerHTML = createGenericFileShell({
      inputId: "qr-scan-file",
      listId: "qr-scan-list",
      label: "Upload foto QR code",
      accept: "image/*",
      note: "Begitu foto QR dimasukkan, scanner akan membaca otomatis.",
      preview: true,
      previewText: "Preview gambar QR tampil di sini.",
      actions: `<button class="button button-primary" id="qr-scan-run" type="button">Scan QR Sekarang</button>`,
    }) + `<div class="result-card"><h3>Hasil Scan</h3><div class="metric-highlight" id="qr-scan-result">-</div><p class="small-note" id="qr-scan-note">Belum ada hasil scan.</p></div>`;
    const input = document.querySelector("#qr-scan-file");
    const list = document.querySelector("#qr-scan-list");
    const preview = document.querySelector("#tool-preview");
    const result = document.querySelector("#qr-scan-result");
    const note = document.querySelector("#qr-scan-note");
    const scan = async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih gambar QR terlebih dahulu.", "warn");
      const img = await loadImageFromFile(file);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      context.drawImage(img, 0, 0);
      preview.innerHTML = "";
      preview.appendChild(canvas);
      const jsQR = await ensureLibrary("jsqr");
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if (!code) {
        result.textContent = "Tidak terbaca";
        note.textContent = "Coba upload gambar yang lebih tajam atau crop lebih dekat ke QR.";
        return setStatus("QR code belum berhasil dibaca.", "warn");
      }
      result.textContent = code.data;
      note.innerHTML = /^https?:\/\//i.test(code.data)
        ? `Link terdeteksi: <a href="${code.data}" target="_blank" rel="noopener">${code.data}</a>`
        : "Pesan QR berhasil dibaca.";
      setStatus("QR code berhasil discan.");
    };
    input.addEventListener("change", async () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      if (input.files[0]) await scan();
    });
    document.querySelector("#qr-scan-run").addEventListener("click", () => { scan().catch((error) => setStatus(error.message, "error")); });
  }

  function renderFaviconGenerator() {
    ui.workspace.innerHTML = createGenericFileShell({
      inputId: "favicon-file",
      listId: "favicon-list",
      label: "Upload gambar untuk favicon",
      accept: "image/*",
      note: "Gambar akan diubah menjadi paket favicon ICO dan PNG multi-size.",
      preview: true,
      previewText: "Preview ukuran favicon akan muncul di sini.",
      actions: `<button class="button button-primary" id="favicon-run" type="button">Generate Favicon</button>`,
    });
    const input = document.querySelector("#favicon-file");
    const list = document.querySelector("#favicon-list");
    const preview = document.querySelector("#tool-preview");
    const progress = createProgressCard("Progress Favicon Generator");
    input.addEventListener("change", () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
    });
    document.querySelector("#favicon-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih gambar terlebih dahulu.", "warn");
      try {
        const image = await loadImageFromFile(file);
        const JSZip = await ensureLibrary("jszip");
        const sizes = [16, 32, 48, 64, 128, 180, 192, 512];
        const zip = new JSZip();
        const pngEntries = [];
        preview.innerHTML = '<div class="favicon-grid"></div>';
        const grid = preview.querySelector(".favicon-grid");
        for (let index = 0; index < sizes.length; index += 1) {
          const size = sizes[index];
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d");
          context.clearRect(0, 0, size, size);
          context.drawImage(image, 0, 0, size, size);
          const blob = await canvasToBlob(canvas, "image/png");
          pngEntries.push({ size, blob });
          zip.file(`favicon-${size}x${size}.png`, blob);
          const card = document.createElement("div");
          card.className = "favicon-card";
          card.innerHTML = `<div class="favicon-size">${size}×${size}</div>`;
          card.appendChild(canvas);
          grid.appendChild(card);
          progress.update(percentLabel(index + 1, sizes.length), `Membuat favicon ukuran ${size}...`);
        }
        const ico = await createIcoBlobFromPngBlobs(pngEntries.filter((entry) => entry.size <= 64));
        zip.file("favicon.ico", ico);
        downloadBlob(await zip.generateAsync({ type: "blob" }), "corechiper-favicon-pack.zip");
        progress.update(100, "Paket favicon siap diunduh.");
        setStatus("Favicon ICO dan ukuran PNG berhasil dibuat.");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
  }

  function renderCanvasImageTool(options) {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "canvas-image-file", listId: "canvas-image-list", label: "Pilih file gambar", accept: "image/*", note: "Unggah gambar dari perangkat Anda." })}${options.extraFields || ""}</div><div class="tool-preview" id="tool-preview"><p class="small-note">Preview hasil akan tampil di sini.</p></div><div class="action-row"><button class="button button-primary" id="canvas-image-run" type="button">${options.buttonLabel}</button></div>`;
    const input = document.querySelector("#canvas-image-file");
    const list = document.querySelector("#canvas-image-list");
    input.addEventListener("change", async () => {
      list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`;
      const file = input.files[0];
      if (!file) return;
      const image = await loadImageFromFile(file);
      showPreview(image);
      if (typeof options.onLoaded === "function") options.onLoaded(image);
    });
    document.querySelector("#canvas-image-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file gambar terlebih dahulu.", "warn");
      try {
        setStatus("Memproses gambar...");
        const image = await loadImageFromFile(file);
        const canvas = document.createElement("canvas");
        const result = await options.onRun({ image, canvas, file });
        showPreview(canvas);
        downloadBlob(result.blob, result.filename);
        setStatus("Gambar berhasil diproses.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function renderSpecialConvertTool(format, filename, note) {
    ui.workspace.innerHTML = html`<div class="tool-form-grid">${inputFileTemplate({ id: "special-convert-file", listId: "special-convert-list", label: "Pilih gambar", accept: "image/jpeg,image/jpg,image/png", note })}</div><div class="tool-preview" id="tool-preview"><p class="small-note">Preview hasil akan tampil di sini.</p></div><div class="action-row"><button class="button button-primary" id="special-convert-run" type="button">Konversi</button></div>`;
    const input = document.querySelector("#special-convert-file");
    const list = document.querySelector("#special-convert-list");
    input.addEventListener("change", () => { list.innerHTML = `<strong>File siap diproses</strong>${fileChipList([...input.files])}`; });
    document.querySelector("#special-convert-run").addEventListener("click", async () => {
      const file = input.files[0];
      if (!file) return setStatus("Pilih file gambar terlebih dahulu.", "warn");
      try {
        setStatus("Mengonversi gambar...");
        const image = await loadImageFromFile(file);
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext("2d").drawImage(image, 0, 0);
        showPreview(canvas);
        downloadBlob(await canvasToBlob(canvas, format, 0.92), filename);
        setStatus("Gambar berhasil dikonversi.");
      } catch (error) { setStatus(error.message, "error"); }
    });
  }

  function convertCase(value, mode) {
    const words = value.trim().split(/\s+/).filter(Boolean);
    if (mode === "uppercase") return value.toUpperCase();
    if (mode === "lowercase") return value.toLowerCase();
    if (mode === "title") return words.map((word) => word[0]?.toUpperCase() + word.slice(1).toLowerCase()).join(" ");
    if (mode === "sentence") return value.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (match) => match.toUpperCase());
    if (mode === "camel") return words.map((word, index) => index === 0 ? word.toLowerCase() : word[0]?.toUpperCase() + word.slice(1).toLowerCase()).join("");
    if (mode === "snake") return words.map((word) => word.toLowerCase()).join("_");
    if (mode === "kebab") return words.map((word) => word.toLowerCase()).join("-");
    return value;
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const value = clean.length === 3 ? clean.split("").map((ch) => ch + ch).join("") : clean;
    return { r: parseInt(value.slice(0, 2), 16), g: parseInt(value.slice(2, 4), 16), b: parseInt(value.slice(4, 6), 16) };
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0; let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0; let g = 0; let b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    const toHex = (value) => Math.round((value + m) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
})();
