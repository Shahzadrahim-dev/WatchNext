import { AppSidebar } from "../presentational/AppSidebar";
import { Outlet } from "react-router-dom";
import { useSearch } from "../../contexts/useSearchContext";
import { useRouteChange } from "../../hooks/useRouteChange";

import Container from "../presentational/Container";
import Header from "./Header";
import Footer from "../presentational/Footer";

import {
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

function MainLayout() {
  const { setSearchInput } = useSearch();

  useRouteChange(function () {
    setSearchInput("");
  }, "/search");

  return (
    <>
      <SidebarProvider>
        <AppSidebar />
        <Container>
          <Header />
          <Outlet />
        </Container>
      </SidebarProvider>
      <Footer />
    </>
  );
}

export default MainLayout;
