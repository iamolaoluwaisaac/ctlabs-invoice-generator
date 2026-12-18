import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ArrowRight, ArrowLeft, UserRound, Package, FileText, Plus, Trash2, Check, ImagePlus, X, Download, Printer, Pencil, Search, ChevronDown } from "lucide-react";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";

interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  price: number;
}

interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}


const currencyCodes = (() => {
  const intlWithCurrencyList = Intl as unknown as {
    supportedValuesOf?: (key: "currency") => string[];
  };

  return intlWithCurrencyList.supportedValuesOf?.("currency") ?? [
    "AED", "AUD", "BDT", "BRL", "CAD", "CHF", "CNY", "DKK", "EGP",
    "EUR", "GBP", "GHS", "HKD", "IDR", "INR", "JPY", "KES", "KRW",
    "MAD", "MXN", "MYR", "NGN", "NOK", "NZD", "PHP", "PKR", "PLN",
    "QAR", "RUB", "SAR", "SEK", "SGD", "THB", "TRY", "TZS", "UGX",
    "USD", "VND", "ZAR", "ZMW",
  ];
})();

const currencyDisplayNames = new Intl.DisplayNames(["en"], {
  type: "currency",
});

const currencyOptions: CurrencyOption[] = currencyCodes .map((code) => {
    let symbol = code;

    try {
      symbol = new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
        currencyDisplay: "narrowSymbol",
      }) .formatToParts(0) .find((part) => part.type === "currency")?.value ?? code;
    } catch {
      // Keep the currency code as the symbol if the browser cannot format it.
    }

    return {
      code,
      name: currencyDisplayNames.of(code) ?? code,
      symbol,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const steps = [
  {
    number: 1,
    title: "Business & Client",
    description: "Add your business and client details.",
    icon: UserRound,
  },
  {
    number: 2,
    title: "Items",
    description: "Add services or products, quantity and price.",
    icon: Package,
  },
  {
    number: 3,
    title: "Preview",
    description: "Review and download your invoice.",
    icon: FileText,
  },
];

const InvoicePage = () => {
  const [activeStep, setActiveStep] = useState(1);

  // Business details
  const [business, setBusiness] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Client details
  const [client, setClient] = useState({
    name: "",
    email: "",
  });

  // Logo upload
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState("");
  const [logoError, setLogoError] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Invoice items
  const [newItem, setNewItem] = useState({
    description: "",
    quantity: "1",
    price: "",
  });

  const [items, setItems] = useState<InvoiceItem[]>([]);

  // Currency is selected once for the entire invoice.
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [currencySearch, setCurrencySearch] = useState("");
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [currencyError, setCurrencyError] = useState("");

  const selectedCurrencyOption = currencyOptions.find(
    (currency) => currency.code === selectedCurrency
  );

  const filteredCurrencies = currencyOptions.filter((currency) => {
    const search = currencySearch.trim().toLowerCase();
    return (
      !search ||
      currency.code.toLowerCase().includes(search) ||
      currency.name.toLowerCase().includes(search) ||
      currency.symbol.toLowerCase().includes(search)
    );
  });

  // Discount
  const [showDiscount, setShowDiscount] = useState(false);
  const [discount, setDiscount] = useState("0");

  // Invoice dates
  const [invoiceDate] = useState(() => new Date());

  const dueDate = new Date(invoiceDate);
  dueDate.setDate(dueDate.getDate() + 7);

  const formatDate = (date: Date) => new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  // Currency formatter. No currency is assumed until the user selects one.
  const formatCurrency = (amount: number) => {
    if (!selectedCurrency) return "—";

    const locale = selectedCurrency === "NGN" ? "en-NG" : "en-US";

    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: selectedCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const currencySymbol = selectedCurrencyOption?.symbol ?? "";

  // Calculations
  const subtotal = items.reduce(
    (total, item) => total + item.quantity * item.price,
    0
  );

  const discountValue = Math.min(
    Math.max(0, Number(discount) || 0),
    subtotal
  );

  const total = subtotal - discountValue;

  // Logo upload
  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [ "image/png", "image/jpeg", "image/svg+xml" ];

    if (!allowedTypes.includes(file.type)) {
      setLogoError("Please upload a PNG, JPG or SVG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo size must not exceed 2MB.");
      event.target.value = "";
      return;
    }

    setLogoError("");

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoPreview(reader.result);
        setLogoName(file.name);
      }
    };

    reader.onerror = () => {
      setLogoError("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    setLogoName("");
    setLogoError("");

    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  // Step 1 navigation
  const handleBusinessNext = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveStep(2);
  };

  // Add invoice item
  const handleAddItem = () => {
    if (!selectedCurrency) {
      setCurrencyError("Please select an invoice currency before adding items.");
      setIsCurrencyDropdownOpen(true);
      return;
    }

    const description = newItem.description.trim();
    const quantity = Number(newItem.quantity);
    const price = Number(newItem.price);

    if (
      !description || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || newItem.price.trim() === "" || price < 0
    ) {
      return;
    }

    const item: InvoiceItem = {
      id: Date.now() + Math.random(),
      description,
      quantity,
      price,
    };

    setItems((previous) => [...previous, item]);

    setNewItem({
      description: "",
      quantity: "1",
      price: "",
    });
  };

  // Delete item
  const handleDeleteItem = (id: number) => {
    setItems((previous) => previous.filter((item) => item.id !== id) );
  };

  // Print or save as PDF
  
  
    const handleDownloadPDF = async () => {
    const invoiceElement = document.querySelector( ".invoice-print-area" ) as HTMLElement | null;

    if (!invoiceElement) {
      alert("Invoice preview not found.");
      return;
    }

    try {
        // Wait for fonts to finish loading
        await document.fonts.ready;

        // Wait for all invoice images to load
        const images = Array.from(
        invoiceElement.querySelectorAll("img")
        );

        await Promise.all(
        images.map(async (img) => {
            if (!img.complete) {
            await new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            });
            }

            if (img.decode) {
            await img.decode().catch(() => undefined);
            }
        })
        );

        // Convert the actual invoice preview into a PNG image
        const imageData = await toPng(invoiceElement, {
          pixelRatio: 3,
          backgroundColor: "#ffffff",
          cacheBust: true,
          skipAutoScale: true,
        });

        // Create PDF document
        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
          compress: true,
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const margin = 8;

        const availableWidth = pageWidth - margin * 2;
        const availableHeight = pageHeight - margin * 2;

        // Calculate image dimensions
        const image = new Image();
        image.src = imageData;

        await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(
          new Error("Unable to load invoice image")
        );
        });

        const ratio = Math.min(
          availableWidth / image.width,
          availableHeight / image.height
        );

        const imageWidth = image.width * ratio;
      
        const imageHeight = image.height * ratio;

        const x = (pageWidth - imageWidth) / 2;
      
        const y = (pageHeight - imageHeight) / 2;

        // Add invoice image to PDF
        pdf.addImage(
          imageData,
          "PNG",
          x,
          y,
          imageWidth,
          imageHeight,
          undefined,
          "FAST"
        );

        // Automatically download the PDF
        pdf.save("Invoice-INV-0001.pdf");

    } catch (error) {
        console.error("PDF generation failed:", error);

        alert(
        "Unable to generate PDF. Please try again. Check the browser console for details."
        );
    }
    };



  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#FFFCFA] px-4 py-8 sm:px-6 lg:px-10">

      {/* PRINT STYLES */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .invoice-print-area,
          .invoice-print-area * {
            visibility: visible !important;
          }

          .invoice-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 25px !important;
            box-shadow: none !important;
            border: none !important;
            transform: none !important;
          }

          .invoice-print-area .invoice-decoration {
            display: none !important;
          }

          body {
            background: white !important;
          }
        }
      `}</style>

      {/* BACKGROUND WAVES */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-0 w-full">
        <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="h-48 w-full sm:h-64" >
          <path d="M0 100 C200 20 350 200 560 100 S900 30 1100 120 S1320 180 1440 70 L1440 260 L0 260 Z" fill="#FFE4D4" />
          <path d="M0 150 C220 80 350 230 560 150 S900 70 1100 150 S1320 220 1440 110 L1440 260 L0 260 Z" fill="#FFD0B4" />
          <path d="M0 210 C180 130 300 260 480 210 S750 130 900 210 S1200 260 1440 170 L1440 260 L0 260 Z" fill="#FF9A60" opacity="0.75" />
          <path d="M0 240 C200 180 350 260 550 230 S850 180 1050 235 S1300 250 1440 210 L1440 260 L0 260 Z" fill="#FFB17F" opacity="0.6" />
        </svg>
      </div>

      {/* MAIN INVOICE CONTAINER */}
      <div className="relative z-10 mx-auto max-w-[1440px] overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.07)]">

        <div className="grid min-h-[720px] lg:grid-cols-[345px_1fr]">

          {/* LEFT SIDEBAR */}
          <aside className="relative flex flex-col overflow-hidden border-b border-gray-100 bg-[#FFFCFA] px-5 py-8 sm:px-8 lg:border-b-0 lg:border-r lg:px-6 lg:py-10">

            <div className="relative z-10 space-y-5">

              {steps.map((step) => {
                const isActive = activeStep === step.number;
                const isCompleted = activeStep > step.number;

                return (
                  <div key={step.number} className={`relative flex gap-5 rounded-xl p-4 transition-all ${ isActive ? "bg-[#FFF0E8]" : "bg-transparent" }`} >
                    {step.number !== 3 && (
                      <div className={`absolute left-[39px] top-[65px] h-[65px] w-px ${ isCompleted ? "bg-[#F15A24]" : "bg-gray-200" }`} />
                    )}

                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold ${
                        isActive || isCompleted
                          ? "border-[#F15A24] bg-[#F15A24] text-white"
                          : "border-gray-300 bg-white text-gray-800"
                      }`}
                    >
                      {isCompleted ? <Check size={23} /> : step.number}
                    </div>

                    <div className="pt-1">
                      <h3 className="text-base font-extrabold text-gray-950">
                        {step.title}
                      </h3>

                      <p className="mt-2 max-w-[180px] text-sm leading-relaxed text-gray-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}

            </div>

            {/* SIDEBAR WAVES */}
            <div className="pointer-events-none absolute bottom-0 left-0 z-0 w-full">
              <svg viewBox="0 0 350 180" preserveAspectRatio="none" className="h-36 w-full lg:h-44" >
                <path d="M0 60 C80 10 130 120 220 75 S300 20 350 60 L350 180 L0 180 Z" fill="#FFE4D4" />
                <path d="M0 100 C80 40 140 150 220 100 S300 55 350 85 L350 180 L0 180 Z" fill="#FFD0B4" />
                <path d="M0 140 C90 80 150 180 220 130 S300 100 350 120 L350 180 L0 180 Z" fill="#FF8C42" />
              </svg>
            </div>

          </aside>

          {/* RIGHT CONTENT */}
          <main className="relative z-10 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

            {/* TOP PROGRESS INDICATOR - STEPS 1 AND 2 */}
            {activeStep !== 3 && (
              <>
                <h1 className="mb-7 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
                  Create Invoice
                </h1>

                <div className="mb-10 flex items-start justify-between">
                  {steps.map((step, index) => {
                    const isActive = activeStep === step.number;
                    const isCompleted = activeStep > step.number;

                    return (
                      <div key={step.number} className="relative flex flex-1 flex-col items-center" >
                        {index !== 0 && (
                          <div
                            className={`absolute right-1/2 top-[22px] h-[2px] w-full ${
                              activeStep >= step.number ? "bg-[#F15A24]" : "bg-gray-200"
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg font-bold ${
                            isActive || isCompleted ? "border-[#F15A24] bg-[#F15A24] text-white" : "border-gray-300 bg-white text-gray-800"
                          }`}
                        >
                          {isCompleted ? <Check size={21} /> : step.number}
                        </div>

                        <p className={`mt-2 text-center text-xs font-bold sm:text-sm ${ isActive ? "text-[#F15A24]" : "text-gray-800" }`} >
                          {step.title}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* STEP 1: BUSINESS & CLIENT */}

            {activeStep === 1 && (
              <form onSubmit={handleBusinessNext} className="space-y-8" >
                {/* BUSINESS INFORMATION */}
                <div>
                  <h2 className="mb-5 flex items-center gap-3 text-xl font-extrabold text-gray-950">
                    <UserRound size={25} />
                    Your Business (Sender)
                  </h2>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_190px] md:items-stretch">

                    {/* BUSINESS FIELDS */}
                    <div className="space-y-4">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Business Name <span className="text-[#F15A24]">*</span>
                        </label>

                        <input
                          type="text"
                          required
                          value={business.name}
                          onChange={(e) => setBusiness({ ...business, name: e.target.value }) }
                          placeholder="Enter your business name"
                          className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none transition focus:border-[#F15A24] focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-gray-800">
                            Email (Optional)
                          </label>

                          <input
                            type="email"
                            value={business.email}
                            onChange={(e) => setBusiness({ ...business, email: e.target.value }) }
                            placeholder="hello@yourbusiness.com"
                            className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-gray-800">
                            Phone (Optional)
                          </label>

                          <input
                            type="tel"
                            value={business.phone}
                            onChange={(e) => setBusiness({ ...business, phone: e.target.value }) }
                            placeholder="+234 901 234 5678"
                            className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* LOGO UPLOAD */}
                    <div className="flex flex-col">
                      <label className="mb-2 block text-sm font-semibold text-gray-800">
                        Business Logo
                      </label>

                      <div className="relative flex min-h-[145px] flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-[#FFFCFA] p-3 text-center transition hover:border-[#F15A24] hover:bg-[#FFF8F4]">

                        {logoPreview ? (
                          <>
                            <button
                              type="button"
                              onClick={handleRemoveLogo}
                              aria-label="Remove uploaded logo"
                              className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-gray-700 text-white shadow-sm hover:bg-red-500"
                            >
                              <X size={15} />
                            </button>

                            <div className="flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                              <img
                                src={logoPreview}
                                alt="Business logo preview"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>

                            <p className="mt-2 max-w-full truncate text-xs font-medium text-gray-600">
                              {logoName}
                            </p>

                            <label htmlFor="business-logo" className="mt-2 cursor-pointer text-xs font-bold text-[#F15A24] hover:underline" >
                              Change Logo
                            </label>
                          </>
                        ) : (
                          <>
                            <ImagePlus size={25} className="mb-2 text-gray-500" />

                            <p className="text-sm font-semibold text-gray-800">
                              Upload Your Logo
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500">
                              PNG, JPG or SVG (Max 2MB)
                            </p>

                            <label htmlFor="business-logo" className="mt-3 inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#F15A24] bg-white px-4 py-2 text-xs font-bold text-[#F15A24] hover:bg-[#FFF0E8]" >
                              Choose Logo
                            </label>
                          </>
                        )}

                        <input
                          ref={logoInputRef}
                          id="business-logo"
                          type="file"
                          accept="image/png,image/jpeg,image/svg+xml"
                          onChange={handleLogoChange}
                          className="hidden"
                        />
                      </div>

                      {logoError && (
                        <p className="mt-2 text-xs font-medium text-red-500">
                          {logoError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200" />

                {/* CLIENT INFORMATION */}
                <div>
                  <h2 className="mb-5 flex items-center gap-3 text-xl font-extrabold text-gray-950">
                    <UserRound size={25} />
                    Client (Bill To)
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-800">
                        Client Name <span className="text-[#F15A24]">*</span>
                      </label>

                      <input
                        type="text"
                        required
                        value={client.name}
                        onChange={(e) => setClient({ ...client, name: e.target.value }) }
                        placeholder="Enter client name"
                        className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-800">
                        Client Email (Optional)
                      </label>

                      <input
                        type="email"
                        value={client.email}
                        onChange={(e) => setClient({ ...client, email: e.target.value }) }
                        placeholder="client@example.com"
                        className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#F15A24] px-8 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#DF4B19]" >
                    Next: Add Items
                    <ArrowRight size={20} />
                  </button>
                </div>
              </form>
            )}


            {/* STEP 2: ITEMS */}

            {activeStep === 2 && (
              <div>
                <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-extrabold text-gray-950">
                      Add Items
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Choose the currency that will be used throughout this invoice.
                    </p>
                  </div>

                  <div className="relative z-30 w-full sm:max-w-[330px]">
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Invoice Currency <span className="text-[#F15A24]">*</span>
                    </label>
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={isCurrencyDropdownOpen}
                      onClick={() => setIsCurrencyDropdownOpen((open) => !open)}
                      className={`flex h-12 w-full items-center justify-between rounded-xl border bg-white px-4 text-left text-sm outline-none transition focus:border-[#F15A24] ${
                        currencyError ? "border-red-400" : "border-gray-300"
                      }`}
                    >
                      {selectedCurrencyOption ? (
                        <span className="truncate font-medium text-gray-900">
                          {selectedCurrencyOption.name} ({selectedCurrencyOption.code}) · {selectedCurrencyOption.symbol}
                        </span>
                      ) : (
                        <span className="text-gray-400">Search and select currency</span>
                      )}
                      <ChevronDown size={18} className="ml-3 shrink-0 text-gray-500" />
                    </button>

                    {isCurrencyDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                        <div className="border-b border-gray-100 p-3">
                          <div className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-3 focus-within:border-[#F15A24]">
                            <Search size={16} className="shrink-0 text-gray-400" />
                            <input
                              autoFocus
                              type="text"
                              value={currencySearch}
                              onChange={(event) => setCurrencySearch(event.target.value)}
                              placeholder="Search name, code or symbol..."
                              className="w-full bg-transparent text-sm outline-none"
                            />
                            {currencySearch && (
                              <button
                                type="button"
                                onClick={() => setCurrencySearch("")}
                                aria-label="Clear currency search"
                                className="text-gray-400 hover:text-gray-700"
                              >
                                <X size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div role="listbox" className="max-h-64 overflow-y-auto p-1">
                          {filteredCurrencies.length > 0 ? (
                            filteredCurrencies.map((currency) => (
                              <button
                                key={currency.code}
                                type="button"
                                role="option"
                                aria-selected={selectedCurrency === currency.code}
                                onClick={() => {
                                  setSelectedCurrency(currency.code);
                                  setCurrencyError("");
                                  setIsCurrencyDropdownOpen(false);
                                  setCurrencySearch("");
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-[#FFF3EC] ${
                                  selectedCurrency === currency.code
                                    ? "bg-[#FFF0E8] text-[#C94B1B]"
                                    : "text-gray-800"
                                }`}
                              >
                                <span className="min-w-0 truncate">
                                  <span className="font-semibold">{currency.name}</span>
                                  <span className="ml-2 text-gray-500">{currency.code}</span>
                                </span>
                                <span className="ml-3 font-semibold">{currency.symbol}</span>
                              </button>
                            ))
                          ) : (
                            <p className="px-3 py-6 text-center text-sm text-gray-500">
                              No matching currency found.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    {currencyError ? (
                      <p className="mt-2 text-xs font-medium text-red-500">{currencyError}</p>
                    ) : (
                      <p className="mt-2 text-xs text-gray-500">
                        {selectedCurrency
                          ? "This currency will be used throughout the invoice. Changing it does not convert existing amounts."
                          : "Currency selection is required before adding items."}
                      </p>
                    )}
                  </div>
                </div>

                {/* ADD ITEM FORM */}
                <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1.8fr_0.7fr_1fr_auto]">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Item / Service <span className="text-[#F15A24]">*</span>
                    </label>

                    <input
                      type="text"
                      value={newItem.description}
                      onChange={(e) =>
                        setNewItem({ ...newItem, description: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddItem();
                        }
                      }}
                      placeholder="e.g. Website Development"
                      className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Qty <span className="text-[#F15A24]">*</span>
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={newItem.quantity}
                      onChange={(e) =>
                        setNewItem({ ...newItem, quantity: e.target.value })
                      }
                      className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Price ({currencySymbol || "—"}) <span className="text-[#F15A24]">*</span>
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newItem.price}
                      onChange={(e) =>
                        setNewItem({ ...newItem, price: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddItem();
                        }
                      }}
                      placeholder="0.00"
                      className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none focus:border-[#F15A24]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#F15A24] px-5 text-sm font-bold text-white hover:bg-[#DF4B19]"
                  >
                    <Plus size={19} />
                    Add Item
                  </button>
                </div>

                {/* ITEMS TABLE */}
                <div className="mt-8 overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full min-w-[680px] text-sm">
                    <thead className="bg-[#F3F4F5]">
                      <tr className="text-left font-bold text-gray-900">
                        <th className="px-5 py-4">#</th>
                        <th className="px-5 py-4">Item / Service</th>
                        <th className="px-5 py-4 text-center">Qty</th>
                        <th className="px-5 py-4 text-right">Price ({currencySymbol})</th>
                        <th className="px-5 py-4 text-right">Amount ({currencySymbol})</th>
                        <th className="px-5 py-4"></th>
                      </tr>
                    </thead>

                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-gray-400">
                            No items added yet. Add your first item above.
                          </td>
                        </tr>
                      ) : (
                        items.map((item, index) => (
                          <tr
                            key={item.id}
                            className="border-b border-gray-100 hover:bg-gray-50"
                          >
                            <td className="px-5 py-5">{index + 1}</td>

                            <td className="px-5 py-5 font-semibold text-gray-900">
                              {item.description}
                            </td>

                            <td className="px-5 py-5 text-center">
                              {item.quantity}
                            </td>

                            <td className="px-5 py-5 text-right">
                              {formatCurrency(item.price)}
                            </td>

                            <td className="px-5 py-5 text-right font-bold text-gray-900">
                              {formatCurrency(item.quantity * item.price)}
                            </td>

                            <td className="px-5 py-5 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                aria-label={`Delete ${item.description}`}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={19} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* INVOICE SUMMARY */}
                <div className="ml-auto mt-5 max-w-[440px]">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="font-semibold text-gray-800">
                      Subtotal
                    </span>

                    <span className="font-bold text-gray-950">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="px-4 py-2">
                    {!showDiscount ? (
                      <button type="button" onClick={() => setShowDiscount(true)} className="text-sm font-bold text-[#F15A24] hover:underline" >
                        + Add Discount
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="text-sm font-semibold text-gray-800">
                          Discount ({currencySymbol})
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={discount}
                          onChange={(e) => setDiscount(e.target.value)}
                          className="h-10 w-32 rounded-lg border border-gray-300 px-3 text-right text-sm outline-none focus:border-[#F15A24]"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setShowDiscount(false);
                            setDiscount("0");
                          }}
                          className="text-sm font-semibold text-red-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    {showDiscount && (
                      <p className="mt-2 text-xs text-gray-500">
                        Discount applied: {formatCurrency(discountValue)}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFE9D9] px-5 py-5">
                    <span className="text-lg font-bold text-gray-950">
                      Total ({selectedCurrency || "—"})
                    </span>

                    <span className="text-xl font-black text-gray-950">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                {/* NAVIGATION */}
                <div className="mt-12 flex flex-col-reverse justify-between gap-4 sm:flex-row">
                  <button type="button" onClick={() => setActiveStep(1)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-7 py-4 text-sm font-bold text-gray-900 hover:bg-gray-50" >
                    <ArrowLeft size={19} />
                    Back
                  </button>

                  <button type="button" disabled={items.length === 0 || !selectedCurrency} onClick={() => setActiveStep(3)} className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#F15A24] px-7 py-4 text-sm font-bold text-white shadow-md hover:bg-[#DF4B19] disabled:cursor-not-allowed disabled:opacity-50" >
                    Next: Preview Invoice
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: INVOICE PREVIEW */}

            {activeStep === 3 && (
              <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[220px_minmax(0,1fr)]">

                {/* MIDDLE: PREVIEW ACTIONS */}
                <div className="order-2 xl:order-1">
                  <h2 className="text-2xl font-extrabold tracking-tight text-gray-950">
                    Invoice Preview
                  </h2>

                  {/* STEP PROGRESS */}
                  <div className="mt-7 flex items-start">
                    {steps.map((step, index) => {
                      const isActive = step.number === 3;
                      const isCompleted = step.number < 3;

                      return (
                        <div key={step.number} className="relative flex flex-1 flex-col items-center" >
                          {index > 0 && (
                            <div className="absolute right-1/2 top-5 h-[2px] w-full bg-[#F15A24]" />
                          )}

                          <div
                            className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                              isActive || isCompleted
                                ? "border-[#F15A24] bg-[#F15A24] text-white"
                                : "border-gray-300 bg-white text-gray-800"
                            }`}
                          >
                            {isCompleted ? (
                              <Check size={20} />
                            ) : (
                              step.number
                            )}
                          </div>

                          <p
                            className={`mt-2 text-center text-[10px] font-bold leading-tight sm:text-xs ${
                              isActive ? "text-[#F15A24]" : "text-gray-800"
                            }`}
                          >
                            {step.title}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-10 text-sm leading-relaxed text-gray-600">
                    Review your invoice details and download or print it instantly.
                  </p>

                  {/* DOWNLOAD PDF */}
                  <button type="button" onClick={handleDownloadPDF} className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#F15A24] px-5 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#DF4B19]" >
                    <Download size={21} />
                    Download PDF
                  </button>

                  {/* PRINT INVOICE */}
                  <button type="button" onClick={handlePrintInvoice} className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-5 py-4 text-sm font-bold text-gray-900 transition hover:bg-gray-50" >
                    <Printer size={21} />
                    Print Invoice
                  </button>

                  {/* EDIT INVOICE */}
                  <button type="button" onClick={() => setActiveStep(1)} className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-5 py-4 text-sm font-bold text-gray-900 transition hover:bg-gray-50" >
                    <Pencil size={21} />
                    Edit Invoice
                  </button>

                </div>

                {/* RIGHT: ACTUAL INVOICE DOCUMENT */}
                <div className="order-1 min-w-0 xl:order-2">

                  <div className="relative mx-auto w-full max-w-[760px] px-2 py-5 sm:px-4 sm:py-8">

                    {/* BACKGROUND DECORATION */}
                    <div className="invoice-decoration absolute right-0 top-4 h-[85%] w-[90%] rotate-[5deg] rounded-[28px] bg-[#FFF0D9]" />

                    {/* SMALL DECORATIVE SPARK */}
                    <div className="invoice-decoration absolute -left-1 top-4 z-20 text-3xl font-bold leading-none text-[#F15A24]">
                      ✳
                    </div>

                    {/* INVOICE PAPER */}
                    <div className="invoice-print-area relative z-10 overflow-hidden rounded-[18px] bg-white shadow-[0_15px_40px_rgba(0,0,0,0.13)]">

                      <div className="p-5 sm:p-7 lg:p-9">

                        {/* INVOICE HEADER */}
                        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-6">

                          {/* BUSINESS LOGO AND DETAILS */}
                          <div className="flex min-w-0 items-center gap-3">

                            {logoPreview ? (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                                <img
                                  src={logoPreview}
                                  alt="Business logo"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#FFF0DF]">
                                <span className="text-2xl font-black italic text-[#F15A24]">
                                  {business.name.charAt(0).toUpperCase() || "A"}
                                </span>
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="break-words text-sm font-extrabold text-gray-950 sm:text-base">
                                {business.name}
                              </h3>

                              <p className="mt-1 text-xs text-gray-500">
                                {business.email || " "}
                              </p>
                            </div>
                          </div>

                          {/* INVOICE NUMBER */}
                          <div className="shrink-0 text-right">
                            <h2 className="text-xl font-black tracking-tight text-gray-950 sm:text-2xl">
                              INVOICE
                            </h2>

                            <span className="mt-2 inline-block rounded-md bg-[#FFF0DF] px-3 py-1 text-[10px] font-bold text-[#C65A20]">
                              INV-0001
                            </span>
                          </div>
                        </div>

                        {/* FROM AND TO */}
                        <div className="grid grid-cols-2 gap-5 border-b border-gray-100 py-6">

                          <div className="min-w-0">
                            <p className="mb-2 text-[10px] font-medium uppercase text-gray-400">
                              From:
                            </p>

                            <p className="break-words text-xs font-bold text-gray-900 sm:text-sm">
                              {business.name}
                            </p>

                            {business.email && (
                              <p className="mt-1 break-all text-[11px] text-gray-500 sm:text-xs">
                                {business.email}
                              </p>
                            )}

                            {business.phone && (
                              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                                {business.phone}
                              </p>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="mb-2 text-[10px] font-medium uppercase text-gray-400">
                              To:
                            </p>

                            <p className="break-words text-xs font-bold text-gray-900 sm:text-sm">
                              {client.name}
                            </p>

                            {client.email && (
                              <p className="mt-1 break-all text-[11px] text-gray-500 sm:text-xs">
                                {client.email}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* INVOICE DATES */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 py-5 text-[10px] text-gray-600 sm:text-xs">

                          <p>
                            <span className="font-bold text-gray-900">
                              Invoice Date:
                            </span>{" "}
                            {formatDate(invoiceDate)}
                          </p>

                          <p>
                            <span className="font-bold text-gray-900">
                              Due Date:
                            </span>{" "}
                            {formatDate(dueDate)}
                          </p>
                        </div>

                        {/* ITEMS TABLE */}
                        <div className="mt-5 overflow-x-auto rounded-lg">

                          <table className="w-full min-w-[430px] text-left text-[10px] sm:text-xs">

                            <thead className="bg-[#F3F4F5]">
                              <tr className="font-bold text-gray-800">
                                <th className="rounded-l-lg px-3 py-3">#</th>
                                <th className="px-3 py-3">Item / Service</th>
                                <th className="px-3 py-3 text-center">Qty</th>
                                <th className="px-3 py-3 text-right">Price ({currencySymbol})</th>
                                <th className="rounded-r-lg px-3 py-3 text-right">Amount ({currencySymbol})</th>
                              </tr>
                            </thead>

                            <tbody>
                              {items.map((item, index) => (
                                <tr
                                  key={item.id}
                                  className="border-b border-gray-100 text-gray-700"
                                >
                                  <td className="px-3 py-4">{index + 1}</td>

                                  <td className="px-3 py-4 font-medium text-gray-900">
                                    {item.description}
                                  </td>

                                  <td className="px-3 py-4 text-center">
                                    {item.quantity}
                                  </td>

                                  <td className="px-3 py-4 text-right">
                                    {formatCurrency(item.price)}
                                  </td>

                                  <td className="px-3 py-4 text-right font-semibold text-gray-900">
                                    {formatCurrency(item.quantity * item.price)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>

                          </table>
                        </div>

                        {/* TOTAL SUMMARY */}
                        <div className="mt-6 space-y-3">

                          {discountValue > 0 && (
                            <>
                              <div className="flex justify-between gap-3 text-xs text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                              </div>

                              <div className="flex justify-between gap-3 text-xs text-gray-600">
                                <span>Discount</span>
                                <span>-{formatCurrency(discountValue)}</span>
                              </div>
                            </>
                          )}

                          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FFE9D9] px-4 py-4 sm:px-5">

                            <span className="text-xs font-bold text-gray-950 sm:text-sm">
                              Total ({selectedCurrency || "—"})
                            </span>

                            <span className="text-base font-black text-gray-950 sm:text-lg">
                              {formatCurrency(total)}
                            </span>

                          </div>
                        </div>

                        {/* FOOTER */}
                        <div className="mt-7 flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
                          <p className="text-[10px] text-gray-400 sm:text-xs">
                            Thank you for your business!
                          </p>
                        </div>

                      </div>

                      {/* ORANGE BOTTOM ACCENT */}
                      <div className="invoice-decoration absolute bottom-0 left-0 h-[12px] w-[34%] rounded-tr-full bg-[#F15A24]" />

                    </div>
                  </div>
                </div>

                {/* BACK TO ITEMS */}
                <div className="order-3 flex justify-start xl:col-span-2">
                  <button type="button" onClick={() => setActiveStep(2)} className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-900 transition hover:bg-gray-50" >
                    <ArrowLeft size={19} />
                    Back to Items
                  </button>
                </div>

              </div>
            )}

          </main>
        </div>
      </div>
    </section>
  );
};

export default InvoicePage;
