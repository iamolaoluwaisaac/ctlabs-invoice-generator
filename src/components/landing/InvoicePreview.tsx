
const InvoicePreview = () => {
  return (
    <div className="relative mx-auto w-full max-w-[510px] px-3 py-8 sm:px-5">

      {/* Soft background decoration */}
      <div className="absolute right-2 top-5 h-[85%] w-[88%] rotate-[5deg] rounded-[35px] bg-[#FFF0D9]" />

      {/* Small decorative sparks */}
      <div className="absolute -left-1 top-5 z-20 text-3xl font-bold leading-none text-[#F15A24]">
        ✳
      </div>

      {/* Invoice Paper */}
      <div className="relative z-10 overflow-hidden rounded-[18px] bg-white shadow-[0_15px_40px_rgba(0,0,0,0.13)]">

        <div className="p-5 sm:p-7">

          {/* Invoice Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-5">

            {/* Business Logo and Name */}
            <div className="flex items-center gap-2.5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF0DF]">
                <span className="text-2xl font-black italic text-[#F15A24]">
                  A
                </span>
              </div>

              <div>
                <h3 className="text-[13px] font-extrabold text-gray-900 sm:text-sm">
                  CT'LABS
                </h3>
                <p className="mt-0.5 text-[9px] text-gray-500 sm:text-[10px]">
                  Software Solutions
                </p>
              </div>

            </div>

            {/* Invoice Title */}
            <div className="text-right">
              <h2 className="text-xl font-black tracking-tight text-gray-950 sm:text-2xl">
                INVOICE
              </h2>

              <span className="mt-1 inline-block rounded-md bg-[#FFF0DF] px-2.5 py-1 text-[9px] font-bold text-[#C65A20]">
                INV-0001
              </span>
            </div>

          </div>

          {/* Sender and Receiver */}
          <div className="grid grid-cols-2 gap-5 border-b border-gray-100 py-5">

            <div>
              <p className="mb-1.5 text-[9px] font-medium text-gray-400">
                FROM:
              </p>

              <p className="text-[11px] font-bold text-gray-900">
                CT'LABS SOFWARE SOLUTIONS
              </p>

              <p className="mt-1 text-[10px] text-gray-500">
                hello@ctlabs.com
              </p>

              <p className="text-[10px] text-gray-500">
                +234 912 478 4973
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-[9px] font-medium text-gray-400">
                TO:
              </p>

              <p className="text-[11px] font-bold text-gray-900">
                GbetPools Ltd
              </p>

              <p className="mt-1 text-[10px] text-gray-500">
                admin@gbetpools.com
              </p>
            </div>

          </div>

          {/* Invoice Dates */}
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 py-4">

            <p className="text-[9px] text-gray-600 sm:text-[10px]">
              <span className="font-bold text-gray-900">
                Invoice Date:
              </span>{" "}
              Dec 8, 2026
            </p>

            <p className="text-[9px] text-gray-600 sm:text-[10px]">
              <span className="font-bold text-gray-900">
                Due Date:
              </span>{" "}
              Dec 15, 2026
            </p>

          </div>

          {/* Invoice Items */}
          <div className="mt-4 overflow-hidden rounded-lg">

            {/* Table Heading */}
            <div className="grid grid-cols-[0.25fr_1.65fr_0.4fr_0.7fr_0.9fr] items-center gap-1 rounded-lg bg-[#F3F4F5] px-2.5 py-3 text-[9px] font-bold text-gray-800">

              <span>#</span>
              <span>Item / Service</span>
              <span>Qty</span>
              <span>Price</span>
              <span className="text-right">Amount</span>

            </div>

            {/* Table Row */}
            <div className="grid grid-cols-[0.25fr_1.65fr_0.4fr_0.7fr_0.9fr] items-center gap-1 px-2.5 py-4 text-[9px] text-gray-700 sm:text-[10px]">

              <span>1</span>

              <span className="font-medium text-gray-900">
                Mobile App Development
              </span>

              <span>1</span>

              <span>₦500,000</span>

              <span className="text-right font-semibold">
                ₦1,500,000
              </span>

            </div>

          </div>

          {/* Total */}
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FFE9D9] px-4 py-3">

            <span className="text-xs font-bold text-gray-900">
              Total (NGN)
            </span>

            <span className="text-sm font-black text-gray-950">
              ₦1,500,000
            </span>

          </div>

        </div>

        {/* Orange bottom accent */}
        <div className="absolute bottom-0 left-0 h-[12px] w-[34%] rounded-tr-full bg-[#F15A24]" />

      </div>

    </div>
  );
};

export default InvoicePreview;
