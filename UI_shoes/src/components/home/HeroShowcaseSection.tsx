const sliderIndicators = [
    { id: 1, active: true },
    { id: 2, active: false },
    { id: 3, active: false },
];

export const HeroShowcaseSection = (): JSX.Element => {
    return (
        <section
            className="flex flex-col h-[600px] items-start justify-center relative self-stretch w-full bg-black"
            aria-label="Khuyến mãi nổi bật"
        >
            <div className="flex flex-col items-start justify-center relative flex-1 self-stretch w-full grow overflow-hidden">
                <div
                    className="absolute w-full h-full top-0 left-0 bg-[url('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop')] bg-cover bg-[50%_50%]"
                    aria-hidden="true"
                />
                <div
                    className="absolute w-full h-full top-0 left-0 bg-[#00000066]"
                    aria-hidden="true"
                />
                <div
                    className="absolute w-full h-full top-0 left-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0)_50%,rgba(0,0,0,0)_100%)]"
                    aria-hidden="true"
                />
                <div className="flex flex-col max-w-screen-xl items-start justify-center px-6 py-0 relative flex-1 w-full grow">
                    <div className="inline-flex pt-0 pb-6 px-0 flex-col items-start relative flex-[0_0_auto]">
                        <div className="inline-flex flex-col items-start px-4 py-1 relative flex-[0_0_auto] bg-[#b7102a] rounded-full">
                            <span className="relative flex items-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-xs tracking-[0] leading-3 whitespace-nowrap">
                                LIMITED EDITION
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col items-start pt-0 pb-4 px-0 flex-[0_0_auto] relative self-stretch w-full">
                        <div className="flex flex-col items-start flex-[0_0_auto] relative self-stretch w-full">
                            <h1 className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Bebas_Neue-Regular',Helvetica] font-normal text-white text-[80px] tracking-[0] leading-[80px]">
                                GIẢM GIÁ ĐẾN 50%
                            </h1>
                        </div>
                    </div>
                    <div className="flex max-w-xl w-[576px] pt-0 pb-10 px-0 flex-col items-start relative flex-[0_0_auto]">
                        <div className="flex flex-col max-w-xl items-start relative w-full flex-[0_0_auto]">
                            <p className="relative self-stretch mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-[#858383] text-xl tracking-[0] leading-7">
                                Bộ sưu tập Xuân-Hè 2024 đã sẵn sàng. Trải nghiệm công nghệ
                                <br />
                                đệm mới nhất từ SNEAKX.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="all-[unset] box-border inline-flex flex-col px-10 py-4 flex-[0_0_auto] bg-[#b7102a] items-center justify-center relative rounded-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        aria-label="Mua ngay"
                    >
                        <span className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'DM_Sans-Regular',Helvetica] font-normal text-white text-lg text-center tracking-[0] leading-7 whitespace-nowrap">
                            Mua ngay
                        </span>
                    </button>
                </div>
            </div>
            <div
                className="flex w-[13.13%] items-start gap-3 absolute left-[43.44%] bottom-10"
                role="tablist"
                aria-label="Điều hướng banner"
            >
                {sliderIndicators.map((indicator) => (
                    <button
                        key={indicator.id}
                        type="button"
                        role="tab"
                        aria-selected={indicator.active}
                        aria-label={`Chuyển đến banner ${indicator.id}`}
                        className={`relative w-12 h-1 rounded-full ${indicator.active ? "bg-[#b7102a]" : "bg-[#ffffff4c]"
                            }`}
                    />
                ))}
            </div>
        </section>
    );
};
