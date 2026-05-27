
const products = [
    {
        id: 1,
        category: "GIÀY CHẠY BỘ",
        name: "Air Zoom Pro 2024 - Elite Edition",
        price: "1.299.000đ",
        imageClassName: "bg-[url('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop')]",

        nameWidthClassName: "w-[250px]",
    },
    {
        id: 2,
        category: "GIÀY THỂ THAO",
        name: 'CloudWalk Elite "Infrared"',
        price: "999.000đ",
        imageClassName: "bg-[url('https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&auto=format&fit=crop')]",

        nameWidthClassName: "w-[196px]",
    },
    {
        id: 3,
        category: "LIFESTYLE",
        name: "SNEAKX Vantage Leather",
        price: "2.150.000đ",
        imageClassName: "bg-[url('https://images.unsplash.com/photo-1539185441755-769473a23570?w=500&auto=format&fit=crop')]",

        nameWidthClassName: "w-48",
    },
    {
        id: 4,
        category: "CẦU LÔNG",
        name: 'AeroCourt Stealth "Blackout"',
        price: "1.450.000đ",
        imageClassName: "bg-[url('https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=500&auto=format&fit=crop')]",

        nameWidthClassName: "w-[221px]",
    },
];

export const NewArrivalsGallerySection = (): JSX.Element => {
    return (
        <section
            className="flex flex-col max-w-screen-xl items-start gap-10 px-6 py-16 relative w-full flex-[0_0_auto]"
            aria-labelledby="new-arrivals-heading"
        >
            <div className="flex items-end justify-between pt-0 pb-4 px-0 relative self-stretch w-full flex-[0_0_auto] border-b [border-bottom-style:solid] border-[#c4c7c7]">
                <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                    <div className="flex flex-col items-start flex-[0_0_auto] relative self-stretch w-full">
                        <h2
                            id="new-arrivals-heading"
                            className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Bebas_Neue-Regular',Helvetica] font-normal text-[#1c1b1b] text-[40px] tracking-[0] leading-[64px] whitespace-nowrap"
                        >
                            SẢN PHẨM MỚI NHẤT
                        </h2>
                    </div>
                    <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                        <p className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-gray-500 text-[15px] tracking-[0] leading-6 whitespace-nowrap">
                            Khám phá những thiết kế vừa cập bến tại SNEAKX
                        </p>
                    </div>
                </div>
                <a
                    href="#"
                    className="inline-flex items-center gap-2 relative flex-[0_0_auto] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7102a] focus-visible:ring-offset-2 rounded-sm"
                    aria-label="Xem tất cả sản phẩm mới nhất"
                >
                    <span className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#b7102a] text-[15px] tracking-[0] leading-6 whitespace-nowrap">
                        Xem tất cả
                    </span>
                    <span className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </span>
                </a>
            </div>
            <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4 xl:grid-rows-[424.39px]">
                {products.map((product) => (
                    <article
                        key={product.id}
                        className="relative w-full h-fit flex flex-col items-start bg-white rounded-xl overflow-hidden shadow-[0px_2px_4px_-2px_#0000001a,0px_4px_6px_-1px_#0000001a]"
                    >
                        <div className="flex flex-col items-start justify-center relative self-stretch w-full flex-[0_0_auto] z-[1] bg-neutral-100 aspect-[1]">
                            <div
                                className={`relative self-stretch w-full h-[290px] ${product.imageClassName} bg-cover bg-[50%_50%]`}
                                role="img"
                                aria-label={product.name}
                            />
                            <div className="inline-flex flex-col items-start px-3 py-1 absolute top-4 left-4 bg-[#b7102a] rounded-full">
                                <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-[10px] tracking-[0] leading-4 whitespace-nowrap">
                                    NEW
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-start gap-1 p-5 relative self-stretch w-full flex-[0_0_auto] z-0">
                            <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                                <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-gray-500 text-xs tracking-[0.60px] leading-4">
                                    {product.category}
                                </div>
                            </div>
                            <div className="h-[22.39px] relative self-stretch w-full">
                                <h3
                                    className={`absolute -top-px left-0 ${product.nameWidthClassName} h-[23px] flex items-center [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#1c1b1b] text-base tracking-[0] leading-[22.4px]`}
                                >
                                    {product.name}
                                </h3>
                            </div>
                            <div className="flex items-center justify-between pt-2 pb-0 px-0 relative self-stretch w-full flex-[0_0_auto]">
                                <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'JetBrains_Mono-Regular',Helvetica] font-normal text-[#b7102a] text-lg tracking-[0] leading-[18px] whitespace-nowrap">
                                        {product.price}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="flex w-10 h-10 bg-black items-center justify-center relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                                    aria-label={`Thêm ${product.name} vào giỏ hàng`}
                                >
                                    <span className="inline-flex flex-col items-center relative flex-[0_0_auto]">
                                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                            <path d="M6 20C5.45 20 4.97917 19.8042 4.5875 19.4125C4.19583 19.0208 4 18.55 4 18C4 17.45 4.19583 16.9792 4.5875 16.5875C4.97917 16.1958 5.45 16 6 16C6.55 16 7.02083 16.1958 7.4125 16.5875C7.80417 16.9792 8 17.45 8 18C8 18.55 7.80417 19.0208 7.4125 19.4125C7.02083 19.8042 6.55 20 6 20ZM16 20C15.45 20 14.9792 19.8042 14.5875 19.4125C14.1958 19.0208 14 18.55 14 18C14 17.45 14.1958 16.9792 14.5875 16.5875C14.9792 16.1958 15.45 16 16 16C16.55 16 17.0208 16.1958 17.4125 16.5875C17.8042 16.9792 18 17.45 18 18C18 18.55 17.8042 19.0208 17.4125 19.4125C17.0208 19.8042 16.55 20 16 20ZM5.15 4L7.55 9H14.55L17.3 4H5.15ZM4.2 2H18.95C19.3333 2 19.625 2.17083 19.825 2.5125C20.025 2.85417 20.0333 3.2 19.85 3.55L16.3 9.95C16.1167 10.2833 15.8708 10.5417 15.5625 10.725C15.2542 10.9083 14.9167 11 14.55 11H7.1L6 13H18V15H6C5.25 15 4.68333 14.6708 4.3 14.0125C3.91667 13.3542 3.9 12.7 4.25 12.05L5.6 9.6L2 2H0V0H3.25L4.2 2Z" fill="white"/>
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
};
