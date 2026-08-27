import Sidebar from "./Sidebar.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";
import { useInventory } from "../contexts/InventoryContext.jsx";
import { useLowStockMonitor } from "../hooks/useLowStockMonitor.jsx";
import "./styles/global.css";

const Layout = ({ children }) => {
  const { products = [], settings = {} } = useInventory();

  useLowStockMonitor(products, settings);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <ErrorBoundary name="page content">
          {children}
        </ErrorBoundary>
      </div>
    </div>
  );
};

export default Layout;
