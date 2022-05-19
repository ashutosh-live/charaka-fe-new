import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';

// Define a type for the slice state
export interface ProductInterface {
  id: number;
  image_url: string;
  name: string;
  type: string;
  sharedBy?: string;
}

const sharedProducts: ProductInterface[] = [
  {
    id: 1,
    image_url: 'https://swiperjs.com/demos/images/nature-1.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 2,
    image_url: 'https://swiperjs.com/demos/images/nature-2.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 3,
    image_url: 'https://swiperjs.com/demos/images/nature-3.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 4,
    image_url: 'https://swiperjs.com/demos/images/nature-4.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 5,
    image_url: 'https://swiperjs.com/demos/images/nature-5.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 6,
    image_url: 'https://swiperjs.com/demos/images/nature-6.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 7,
    image_url: 'https://swiperjs.com/demos/images/nature-7.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 8,
    image_url: 'https://swiperjs.com/demos/images/nature-8.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 9,
    image_url: 'https://swiperjs.com/demos/images/nature-9.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  }
]

export const products: ProductInterface[] = [
    {
      id: 1,
      image_url: 'https://swiperjs.com/demos/images/nature-1.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 2,
      image_url: 'https://swiperjs.com/demos/images/nature-2.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 3,
      image_url: 'https://swiperjs.com/demos/images/nature-3.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 4,
      image_url: 'https://swiperjs.com/demos/images/nature-4.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 5,
      image_url: 'https://swiperjs.com/demos/images/nature-5.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 6,
      image_url: 'https://swiperjs.com/demos/images/nature-6.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 7,
      image_url: 'https://swiperjs.com/demos/images/nature-7.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 8,
      image_url: 'https://swiperjs.com/demos/images/nature-8.jpg',
      name: "Ice Cream",
      type: "Dessert",
    },
    {
      id: 9,
      image_url: 'https://swiperjs.com/demos/images/nature-9.jpg',
      name: "Ice Cream",
      type: "Dessert",
    }
]

interface ProductState {
    products: ProductInterface[];
    sharedProducts: ProductInterface[];
    popularReplacement: ProductInterface[];
    additives: ProductInterface[];
    plants: ProductInterface[];
    trendingReplacement: ProductInterface[];

}

// Define the initial state using that type
const initialState: ProductState = {
  products: products,
  sharedProducts: sharedProducts,
  popularReplacement: products,
  additives: products,
  plants: products,
  trendingReplacement: products
}

interface SaveSharedProductPayload {
  sharedProducts: ProductInterface[];
}

interface SaveProductPayload {
    products: ProductInterface[];
}

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    saveDashboardSharedProductData: (state, action: PayloadAction<SaveSharedProductPayload>) => {
        state.sharedProducts = action.payload.sharedProducts || []
    },
    saveDashboardProductData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.products = action.payload.products || []
    },
    savePopularReplacementProductData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.popularReplacement = action.payload.products || []
    },
    saveAdditivesData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.additives = action.payload.products || []
    },
    savePlantsData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.plants = action.payload.products || []
    },
    saveTrendingReplacementData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.trendingReplacement = action.payload.products || []
    }
  },
});

const {
    saveDashboardSharedProductData,
    saveDashboardProductData,
    savePopularReplacementProductData,
    saveAdditivesData,
    savePlantsData,
    saveTrendingReplacementData
} = dashboardSlice.actions;

export const getProductData = () => async (dispatch: AppDispatch) => {
  dispatch(saveDashboardProductData({products: products}));
}

export const getPopularReplacementProductData = () => async (dispatch: AppDispatch) => {
  dispatch(savePopularReplacementProductData({products: products}));
}

export const getAdditivesData = () => async (dispatch: AppDispatch) => {
  dispatch(saveAdditivesData({products: products}));
}

export const getPlantsData = () => async (dispatch: AppDispatch) => {
  dispatch(savePlantsData({products: products}));
}

export const getTrendingReplacementData = () => async (dispatch: AppDispatch) => {
  dispatch(saveTrendingReplacementData({products: products}));
}

export const getSharedProductData = () => async (dispatch: AppDispatch) => {
    dispatch(saveDashboardSharedProductData({sharedProducts: sharedProducts}));
}
  
export default dashboardSlice.reducer;
