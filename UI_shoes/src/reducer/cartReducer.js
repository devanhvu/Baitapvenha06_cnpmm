import {
  SET_CART,
  CART_LOADING,
  TOGGLE_DRAWER,
  OPEN_DRAWER,
  CLOSE_DRAWER,
  LOGOUT,
} from '../action/type';

const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
  drawerOpen: false,
};

const calcTotals = (items = []) => ({
  totalItems: items.reduce((s, i) => s + i.quantity, 0),
  totalPrice: items.reduce((s, i) => s + (i.discountPrice ?? i.price) * i.quantity, 0),
  // let totalItems = 0;
  // let totalPrice = 0;
  // for (i = 0; i < items.length; i++) {
  //   totalItems += items[i].quantity;
  //   if (items[i].discountPrice) {
  //     totalPrice += items[i].discountPrice * items[i].quantity;
  //   }
  //   else {
  //     totalPrice += items[i].price * items[i].quantity;
  //   }
  // }
  // return {
  //   totalItems,
  //   totalPrice,
  // }
});

const cartReducer = (state = initialState, action) => {
  switch (action.type) {
    case CART_LOADING:
      return { ...state, isLoading: action.payload };

    case SET_CART: {
      const items = action.payload?.items ?? [];
      return {
        ...state,
        items,
        ...calcTotals(items),
        isLoading: false,
      };
    }

    case TOGGLE_DRAWER:
      return { ...state, drawerOpen: !state.drawerOpen };

    case OPEN_DRAWER:
      return { ...state, drawerOpen: true };

    case CLOSE_DRAWER:
      return { ...state, drawerOpen: false };

    case LOGOUT:
      // Xóa cart khi đăng xuất
      return { ...initialState };

    default:
      return state;
  }
};

export default cartReducer;
