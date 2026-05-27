const countdownItems = [
    { value: "02", label: "GIỜ" },
    { value: "14", label: "PHÚT" },
    { value: "37", label: "GIÂY" },
];

const promotions = [
    {
        id: 1,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80",
        imageHeightClass: "h-[255.98px]",
        discount: "-40%",
        title: "SNEAKX Velocity Runner",
        salePrice: "850.000đ",
        originalPrice: "1.420.000đ",
        soldPercent: 80,
        remainingText: "CÒN 4 SẢN PHẨM",
        cardGapClass: "gap-[24.01px]",
    },
    {
        id: 2,
        image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&auto=format&fit=crop&q=80",
        imageHeightClass: "h-[255.98px]",
        discount: "-25%",
        title: 'Air Max Infinity "Volt"',
        salePrice: "1.890.000đ",
        originalPrice: "2.520.000đ",
        soldPercent: 45,
        remainingText: "CÒN 12 SẢN PHẨM",
        cardGapClass: "gap-[24.01px]",
    },
    {
        id: 3,
        image: "https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=500&auto=format&fit=crop&q=80",
        imageHeightClass: "h-64",
        discount: "-50%",
        title: 'Dunk Low Pro "Gold"',
        salePrice: "1.100.000đ",
        originalPrice: "2.200.000đ",
        soldPercent: 92,
        remainingText: "CÒN 2 SẢN PHẨM",
        cardGapClass: "gap-6",
    },
];

export const LimitedTimePromotionsSection = (): JSX.Element => {
    return (
        <section
            aria-labelledby="limited-time-promotions-heading"
            className="flex flex-col items-start px-0 py-16 relative self-stretch w-full flex-[0_0_auto] bg-black"
        >
            <div className="flex flex-col max-w-screen-xl items-start gap-16 px-6 py-0 relative w-full flex-[0_0_auto] mx-auto">
                <div className="flex items-center justify-between relative self-stretch w-full flex-[0_0_auto]">
                    <div className="inline-flex flex-col items-start gap-4 relative flex-[0_0_auto]">
                        <div className="flex self-stretch w-full flex-col items-start relative flex-[0_0_auto]">
                            <h2
                                id="limited-time-promotions-heading"
                                className="relative w-fit mt-[-1.00px] [font-family:'Bebas_Neue-Regular',Helvetica] font-normal text-transparent text-6xl tracking-[0] leading-[75px]"
                            >
                                <span className="text-white">
                                    CHƯƠNG TRÌNH
                                    <br />
                                </span>
                                <span className="text-[#b7102a]">KHUYẾN MÃI HOT</span>
                            </h2>
                        </div>
                        <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                            <p className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#858383] text-lg tracking-[0] leading-7 whitespace-nowrap">
                                Cơ hội sở hữu những mẫu giày đình đám với giá cực hời.
                            </p>
                        </div>
                    </div>
                    <div
                        aria-label="Thời gian còn lại của chương trình khuyến mãi"
                        className="inline-flex items-center gap-[23.99px] relative flex-[0_0_auto]"
                    >
                        <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#b7102a] text-[15px] tracking-[1.50px] leading-6 whitespace-nowrap">
                                KẾT THÚC SAU:
                            </div>
                        </div>
                        <div className="inline-flex items-start gap-3 relative flex-[0_0_auto]">
                            {countdownItems.map((item, index) => (
                                <div
                                    key={item.label}
                                    className="inline-flex items-start gap-3 relative flex-[0_0_auto]"
                                >
                                    <div className="inline-flex flex-col items-center relative self-stretch flex-[0_0_auto]">
                                        <div className="flex w-16 h-16 items-center justify-center pt-[14.5px] pb-[15.5px] px-0 relative bg-[#1c1b1b] rounded-xl border border-solid border-[#7478784c]">
                                            <div className="relative flex items-center justify-center w-fit [font-family:'JetBrains_Mono-Regular',Helvetica] font-normal text-white text-2xl text-center tracking-[0] leading-8 whitespace-nowrap">
                                                {item.value}
                                            </div>
                                        </div>
                                        <div className="inline-flex pt-2 pb-0 px-0 flex-col items-start relative flex-[0_0_auto]">
                                            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#858383] text-[10px] tracking-[0] leading-4 whitespace-nowrap">
                                                {item.label}
                                            </div>
                                        </div>
                                    </div>
                                    {index < countdownItems.length - 1 && (
                                        <div
                                            className="inline-flex items-center relative self-stretch flex-[0_0_auto]"
                                            aria-hidden="true"
                                        >
                                            <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                                                <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-3xl tracking-[0] leading-9 whitespace-nowrap">
                                                    :
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-3 grid-rows-[516px] h-fit gap-8 w-full">
                    {promotions.map((promotion, index) => (
                        <article
                            key={promotion.id}
                            className={`${index === 0 ? "col-[1_/_2]" : index === 1 ? "col-[2_/_3]" : "col-[3_/_4]"} ${promotion.cardGapClass} relative row-[1_/_2] w-full h-fit flex flex-col items-start p-6 bg-white rounded-2xl overflow-hidden`}
                        >
                            <div className="flex flex-col items-start justify-center relative self-stretch w-full flex-[0_0_auto] rounded-xl overflow-hidden aspect-[1.33]">
                                <div
                                    className={`${promotion.imageHeightClass} relative self-stretch w-full bg-cover bg-[50%_50%]`}
                                    style={{ backgroundImage: `url(${promotion.image})` }}
                                    role="img"
                                    aria-label={promotion.title}
                                />
                                <div className="inline-flex flex-col items-start px-3 py-1 absolute top-4 right-4 bg-[#b7102a] rounded-full">
                                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-sm tracking-[0] leading-5 whitespace-nowrap">
                                        {promotion.discount}
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-start gap-4 relative self-stretch w-full flex-[0_0_auto]">
                                <div className="self-stretch flex-[0_0_auto] flex flex-col w-full items-start relative">
                                    <h3 className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#1c1b1b] text-xl tracking-[0] leading-7">
                                        {promotion.title}
                                    </h3>
                                </div>
                                <div className="flex items-baseline gap-3 relative self-stretch w-full flex-[0_0_auto]">
                                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'JetBrains_Mono-Regular',Helvetica] font-normal text-[#b7102a] text-2xl tracking-[0] leading-8 whitespace-nowrap">
                                        {promotion.salePrice}
                                    </div>
                                    <div className="relative flex items-center w-fit [font-family:'DM_Sans-Regular',Helvetica] font-normal text-gray-500 text-sm tracking-[0] leading-5 line-through whitespace-nowrap">
                                        {promotion.originalPrice}
                                    </div>
                                </div>
                                <div className="flex flex-col items-start gap-2 relative self-stretch w-full flex-[0_0_auto]">
                                    <div
                                        className={`flex items-start justify-between ${promotion.id === 2 ? "pl-0 pr-[0.01px] py-0" : ""} relative self-stretch w-full flex-[0_0_auto]`}
                                    >
                                        <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                                            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#b7102a] text-xs tracking-[0] leading-4 whitespace-nowrap">
                                                ĐÃ BÁN {promotion.soldPercent}%
                                            </div>
                                        </div>
                                        <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                                            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-gray-500 text-xs tracking-[0] leading-4 whitespace-nowrap">
                                                {promotion.remainingText}
                                            </div>
                                        </div>
                                    </div>
                                    <div
                                        className="relative self-stretch w-full h-2 bg-[#f1edec] rounded-full overflow-hidden"
                                        aria-label={`Đã bán ${promotion.soldPercent}%`}
                                    >
                                        <div
                                            className="h-full bg-[#b7102a] rounded-full"
                                            style={{ width: `${promotion.soldPercent}%` }}
                                        />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Mua ngay sản phẩm ${promotion.title} với giá ${promotion.salePrice}`}
                                    className="flex px-0 py-3 self-stretch w-full flex-[0_0_auto] bg-[#b7102a] items-center justify-center relative rounded-full"
                                >
                                    <span className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-[15px] text-center tracking-[0] leading-6 whitespace-nowrap">
                                        Mua ngay — Giá tốt
                                    </span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};
