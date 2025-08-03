import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Slot } from "@radix-ui/react-slot";
import * as Dialog from "@radix-ui/react-dialog";

import * as React from "react";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// function Demo({ flag }) {
//   const str = flag ? "hi" : "hi";

//   React.useEffect(() => {
//     console.log("Effect runs");
//   }, [str]);

//   return <h1> hi </h1>;
// }

// export default function App() {
//   const [flag, setFlag] = React.useState(true);

//   return (
//     <div>
//       <Demo flag={flag} />
//       <button onClick={() => setFlag((f) => !f)}>
//         Toggle
//       </button>
//     </div>
//   );
// }

// function Test2() {
//   React.useEffect(() => {
//     console.log("Test2 Effect");
//   }, []);

//   return <></>;
// }

// function Test() {
//   React.useEffect(() => {
//     console.log("Test Effect");
//   }, []);

//   return (
//     <>
//       <Test2 />
//     </>
//   );
// }

// const initialState = {
//   myArr: [],
// };

// function reducerF() {}

// function Test() {
//   const [{ myArr }, dispatch] = React.useReducer(
//     reducerF,
//     initialState,
//   );
//   const potato = React.useMemo(() => [], []);
//   const [count, setCount] = React.useState(0);

//   React.useEffect(() => {
//     console.log("hi");
//   }, [potato]);

//   return (
//     <>
//       <button onClick={() => setCount((p) => p + 1)}>
//         {count}
//       </button>
//     </>
//   );
// }
