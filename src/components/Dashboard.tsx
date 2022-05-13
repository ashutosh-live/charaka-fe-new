import Swiper from "./swiper";

export interface ProductInterface {
    id: number;
    url: string;
    name: string;
    type: string;
}

export const products: ProductInterface[] = [
    {
        id: 1,
        url: 'https://swiperjs.com/demos/images/nature-1.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 2,
        url: 'https://swiperjs.com/demos/images/nature-2.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 3,
        url: 'https://swiperjs.com/demos/images/nature-3.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 4,
        url: 'https://swiperjs.com/demos/images/nature-4.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 5,
        url: 'https://swiperjs.com/demos/images/nature-5.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 6,
        url: 'https://swiperjs.com/demos/images/nature-6.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 7,
        url: 'https://swiperjs.com/demos/images/nature-7.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 8,
        url: 'https://swiperjs.com/demos/images/nature-8.jpg',
        name: "Ice Cream",
        type: "Dessert"
    },
    {
        id: 9,
        url: 'https://swiperjs.com/demos/images/nature-9.jpg',
        name: "Ice Cream",
        type: "Dessert"
    }
]
const Dashboard = () => {
    return(
        <>
            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        My Products
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg" alt=""/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Popular Replacements
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Additives
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Plants
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Trending Replacements
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>
        </>
    )
}

export default Dashboard;
