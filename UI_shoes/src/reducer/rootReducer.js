import { combineReducers } from 'redux';

import counterReducer from './counterReducer';
import authReducer from './authReducer';
import cartReducer from './cartReducer';


const rootReducer = combineReducers({

    counter: counterReducer,
    auth: authReducer,
    cart: cartReducer,

});

export default rootReducer;
