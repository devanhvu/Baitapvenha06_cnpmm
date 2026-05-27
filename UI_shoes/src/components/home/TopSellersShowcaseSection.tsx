
const products = [
    {
        rank: "#1",
        rankBg: "bg-amber-500",
        name: "Jordan 1 Retro High",
        price: "4.290.000đ",
        rating: "4.9 (528)",
        imageClass: "bg-[url('https://images.unsplash.com/photo-1556906781-9a412961a28c?w=200&auto=format&fit=crop')]",
        stars: [1, 2, 3, 4, 5],
        nameMarginClass: "mr-[-38.00px]",
        ratingMarginClass: "mr-[-26.50px]",
    },
    {
        rank: "#2",
        rankBg: "bg-[#747878]",
        name: "Cloud Grey V3",
        price: "2.850.000đ",
        rating: "4.7 (312)",
        imageClass: "bg-[url('https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=200&auto=format&fit=crop')]",
        stars: [1, 2, 3, 4, 5],
        nameMarginClass: "mr-[-3.31px]",
        ratingMarginClass: "mr-[-22.78px]",
    },
    {
        rank: "#3",
        rankBg: "bg-[#bb7336]",
        name: "Navy Runner X",
        price: "1.790.000đ",
        rating: "5.0 (189)",
        imageClass: "bg-[url('https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=200&auto=format&fit=crop')]",
        stars: [1, 2, 3, 4, 5],
        nameMarginClass: "mr-[-3.50px]",
        ratingMarginClass: "mr-[-24.30px]",
    },
];

export const TopSellersShowcaseSection = (): JSX.Element => {
    return (
        <section
            aria-labelledby="top-sellers-heading"
            className="flex flex-col items-start px-0 py-16 relative self-stretch w-full flex-[0_0_auto] bg-[#f7f3f2]"
        >
            <div className="flex flex-col max-w-screen-xl items-start gap-10 px-6 py-0 relative w-full flex-[0_0_auto]">
                <header className="flex items-center gap-3 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                        <div
                            aria-hidden="true"
                            className="relative flex items-center w-fit mt-[-1.00px] [font-family:'FreeSerif-Regular',Helvetica] font-normal text-[#1c1b1b] text-4xl tracking-[0] leading-10 whitespace-nowrap"
                        >
                            🔥
                        </div>
                    </div>
                    <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                        <h2
                            id="top-sellers-heading"
                            className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Bebas_Neue-Regular',Helvetica] font-normal text-[#1c1b1b] text-[40px] tracking-[0] leading-[64px] whitespace-nowrap"
                        >
                            BÁN CHẠY NHẤT
                        </h2>
                    </div>
                </header>
                <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-3 md:grid-rows-[160px] h-fit">
                    {products.map((product, index) => (
                        <article
                            key={product.rank}
                            aria-label={`${product.rank} ${product.name}`}
                            className={`relative w-full h-40 flex items-start gap-6 p-4 bg-white rounded-xl overflow-hidden shadow-[0px_2px_4px_-2px_#0000001a,0px_4px_6px_-1px_#0000001a] ${index === 0
                                    ? "col-[1_/_2] row-[1_/_2]"
                                    : index === 1
                                        ? "col-[2_/_3] row-[1_/_2]"
                                        : "col-[3_/_4] row-[1_/_2]"
                                }`}
                        >
                            <div className="flex flex-col w-32 h-32 items-start justify-center relative bg-neutral-100 rounded-lg overflow-hidden">
                                <div
                                    role="img"
                                    aria-label={product.name}
                                    className={`relative flex-1 self-stretch w-full grow ${product.imageClass} bg-cover bg-[50%_50%]`}
                                />
                            </div>
                            <div className="inline-flex flex-col items-start justify-center relative self-stretch flex-[0_0_auto]">
                                <div className="h-[26.39px] relative self-stretch w-full">
                                    <div className="-top-px flex flex-col w-full items-start relative">
                                        <h3
                                            className={`relative flex items-center w-fit mt-[-1.00px] ${product.nameMarginClass} [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#1c1b1b] text-base tracking-[0] leading-[22.4px] whitespace-nowrap`}
                                        >
                                            {product.name}
                                        </h3>
                                    </div>
                                </div>
                                <div className="flex pt-0 pb-2 px-0 self-stretch w-full flex-col items-start relative flex-[0_0_auto]">
                                    <div
                                        className="flex items-center gap-1 relative self-stretch w-full flex-[0_0_auto]"
                                        aria-label={`Đánh giá ${product.rating}`}
                                    >
                                        {product.stars.map((star, starIndex) => (
                                            <div
                                                key={`${product.rank}-star-${starIndex}`}
                                                className="inline-flex flex-col items-start relative flex-[0_0_auto]"
                                            >
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                    <path
                                                        d="M6 1L7.545 4.13L11 4.635L8.5 7.07L9.09 10.51L6 8.885L2.91 10.51L3.5 7.07L1 4.635L4.455 4.13L6 1Z"
                                                        fill="#F59E0B"
                                                    />
                                                </svg>
                                            </div>
                                        ))}
                                        <div
                                            className={`inline-flex pl-1 pr-0 py-0 ${product.ratingMarginClass} flex-col items-start relative flex-[0_0_auto]`}
                                        >
                                            <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-gray-500 text-xs tracking-[0] leading-4 whitespace-nowrap">
                                                {product.rating}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                                    <p className="relative flex items-center w-fit mt-[-1.00px] [font-family:'JetBrains_Mono-Regular',Helvetica] font-normal text-black text-lg tracking-[0] leading-[18px] whitespace-nowrap">
                                        {product.price}
                                    </p>
                                </div>
                            </div>
                            <div
                                className={`inline-flex flex-col items-start px-4 py-1 absolute top-0 left-0 ${product.rankBg} rounded-[0px_0px_12px_0px]`}
                            >
                                <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-lg tracking-[0] leading-7 whitespace-nowrap">
                                    {product.rank}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};
