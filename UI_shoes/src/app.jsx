import React from "react";
import { createRoot } from "react-dom/client";
import { Provider, connect } from "react-redux";
import store from "./redux/store";
import { increaseCounter, decreaseCounter } from "./action/action";

function App(props) {
    return (
        <div className="App p-10">
            <h1 className="text-2xl font-bold mb-4">Test Redux</h1>
            <div className="text-xl mb-4">Count: {props.count123}</div>

            <button
                className="bg-blue-500 text-white px-4 py-2 rounded mr-2"
                onClick={() => props.increaseCounter()}
            >
                Increase Count
            </button>

            <button
                className="bg-red-500 text-white px-4 py-2 rounded"
                onClick={() => props.decreaseCounter()}
            >
                Decrease Count
            </button>
        </div>
    );
}
// state của redux
// map state ( reduz store) + props react
// prop để re-render data
//mapStateToProps là hàm dùng để lấy state từ Redux
// --> rồi truyền thành props cho component React.
const mapStateToProps = state => {
    return {
        //c count biến tự đặt
        // tự động truyền prop qua react 1 biến tên count
        count123: state.counter.count,
    };
};

//map dispatch(redux)  to prop react
const mapDispatchToProps = dispatch => {
    return {
        increaseCounter: () => dispatch(increaseCounter()),
        decreaseCounter: () => dispatch(decreaseCounter()),
    };
};

const ConnectedApp = connect(mapStateToProps, mapDispatchToProps)(App);

// Mount to DOM
const rootElement = document.getElementById("root");
if (rootElement) {
    createRoot(rootElement).render(
        <Provider store={store}>
            <ConnectedApp />
        </Provider>
    );
}