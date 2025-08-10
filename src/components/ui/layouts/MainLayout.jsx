import { AppSidebar } from "@/components/ui/organisms/AppSidebar";
import { Outlet } from "react-router-dom";
import { useSearch } from "@/features/search";
import { useRouteChange } from "@/hooks/ui/useRouteChange";

import Container from "@/components/ui/layouts/Container";
import Header from "@/components/ui/organisms/Header";
import Footer from "@/components/ui/organisms/Footer";

import {
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/organisms/sidebar";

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
