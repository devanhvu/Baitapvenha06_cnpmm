import { INCREMENT, DECREMENT } from '../action/type';


const INITIAL_STATE = {

    count: 0,
};

const reducer = (state = INITIAL_STATE, action) => {

    switch (action.type) {

        case INCREMENT:

            return {
                // copy lại trạng thái trước đấy dùng ...
                ...state, count: state.count + 1,

            };

        case DECREMENT:

            return {
                ...state, count: state.count - 1,

            };

        default: return state;

    }

};

export default reducer;