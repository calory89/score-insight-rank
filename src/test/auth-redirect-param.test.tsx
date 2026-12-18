import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import SignIn from "@/pages/auth/SignIn";
import SignUp from "@/pages/auth/SignUp";
import { safeReturnPath } from "@/lib/auth-return";

// A signed-in visitor opens a sign-in or sign-up link that somebody else wrote.
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithPassword: vi.fn(), signUp: vi.fn() } } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "test-user" } }) }));
vi.mock("@/components/realhunt/RHNav", () => ({ default: () => null }));
vi.mock("@/components/realhunt/RHFooter", () => ({ default: () => null }));
vi.mock("@/hooks/useDocumentMeta", () => ({ default: () => undefined }));
vi.mock("@/lib/fbpixel", () => ({ fbLead: vi.fn() }));

function Where() { const l = useLocation(); return <output aria-label="Current route">{l.pathname + l.search}</output>; }
const open = (url: string) => render(
  <MemoryRouter initialEntries={[url]}>
    <Routes>
      <Route path="/auth/sign-in" element={<SignIn />} />
      <Route path="/auth/sign-up" element={<SignUp />} />
      <Route path="*" element={null} />
    </Routes>
    <Where />
  </MemoryRouter>,
);
const outside = ["//evil.example/login", "/\\evil.example/login", "/\\/evil.example", "/\t/evil.example", "/a/..//evil.example/login", "/.//evil.example", "https://evil.example/login"];

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(cleanup);

test("the return address never keeps a path that a browser would read as another site", () => {
  for (const bad of outside) expect(safeReturnPath(bad)).toBe("/");
  for (const good of ["/pricing?plan=pro", "/app/brand", "/homes/spain?max=200000#list", "/"]) expect(safeReturnPath(good)).toBe(good);
});

test.each(outside)("sign-in ignores a ?redirect= that points outside the site: %j", async (bad) => {
  open("/auth/sign-in?redirect=" + encodeURIComponent(bad));
  await waitFor(() => expect(screen.getByLabelText("Current route")).toHaveTextContent(/^\/$/));
});

test.each(outside)("sign-up ignores a ?redirect= that points outside the site: %j", async (bad) => {
  open("/auth/sign-up?redirect=" + encodeURIComponent(bad));
  await waitFor(() => expect(screen.getByLabelText("Current route")).toHaveTextContent(/^\/$/));
});

test("our own pages still work as the return address, and sign-up keeps /app as its default", async () => {
  open("/auth/sign-in?redirect=" + encodeURIComponent("/app/brand"));
  await waitFor(() => expect(screen.getByLabelText("Current route")).toHaveTextContent("/app/brand"));
  cleanup();
  open("/auth/sign-up?redirect=" + encodeURIComponent("/pricing?plan=pro"));
  await waitFor(() => expect(screen.getByLabelText("Current route")).toHaveTextContent("/pricing?plan=pro"));
  cleanup();
  open("/auth/sign-up");
  await waitFor(() => expect(screen.getByLabelText("Current route")).toHaveTextContent(/^\/app$/));
});
