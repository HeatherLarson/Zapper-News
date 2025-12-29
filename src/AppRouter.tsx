import { BrowserRouter, Route, Routes, useParams } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";
import { nip19 } from "nostr-tools";

import Index from "./pages/Index";
import Login from "./pages/Login";
import CreatePost from "./pages/CreatePost";
import PostDetail from "./pages/PostDetail";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import TagFeed from "./pages/TagFeed";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

// Component to handle NIP-19 routing
function NIP19Router() {
  const { nip19Id } = useParams<{ nip19Id: string }>();

  if (!nip19Id) {
    return <NotFound />;
  }

  // Try to decode as NIP-19
  try {
    const decoded = nip19.decode(nip19Id);

    switch (decoded.type) {
      case 'npub':
      case 'nprofile':
        return <Profile />;
      case 'note':
      case 'nevent':
        return <PostDetail />;
      case 'naddr':
        return <PostDetail />;
      default:
        return <NotFound />;
    }
  } catch {
    // Not a valid NIP-19, check if it's a raw hex
    if (/^[a-f0-9]{64}$/i.test(nip19Id)) {
      // Assume it's an event ID
      return <PostDetail />;
    }
    return <NotFound />;
  }
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/post" element={<CreatePost />} />
        <Route path="/search" element={<Search />} />
        <Route path="/t/:tag" element={<TagFeed />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/profile" element={<Settings />} />

        {/* Catch NIP-19 identifiers */}
        <Route path="/:nip19Id" element={<NIP19Router />} />

        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
