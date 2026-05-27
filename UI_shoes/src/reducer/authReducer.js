import { LOGIN_SUCCESS, LOGOUT } from '../action/type';

const INITIAL_STATE = {
    isAuthenticated: false,
    user: null,  // { id, username, email, role, avatar }
    token: null,
};

const authReducer = (state = INITIAL_STATE, action) => {
    switch (action.type) {
        case LOGIN_SUCCESS:
            return {
                ...state,
                isAuthenticated: true,
                user: action.payload.user,
                token: null,
            };

        case LOGOUT:
            return {
                ...INITIAL_STATE,
            };

        default:
            return state;
    }
};

export default authReducer;
