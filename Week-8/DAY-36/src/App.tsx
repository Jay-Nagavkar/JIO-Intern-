import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.tsx";
import { OverviewPage } from "./pages/OverviewPage.tsx";
import { RfcDirectoryPage } from "./pages/RfcDirectoryPage.tsx";
import { RfcDetailPage } from "./pages/RfcDetailPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<OverviewPage />} />
          <Route path="rfcs" element={<RfcDirectoryPage />} />
          <Route path="rfcs/:slug" element={<RfcDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;