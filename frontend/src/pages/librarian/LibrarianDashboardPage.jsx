import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { cn } from "../../components/lib/utils";
import { Sidebar, SidebarBody, SidebarLink } from "../../components/ui/sidebar";
import {
  IconHome,
  IconBook2,
  IconUsers,
  IconExchange,
  IconUser,
  IconArrowLeft,
  IconSettings,
  IconUserBolt,
  IconBrandTabler
} from "@tabler/icons-react";
import { motion } from "framer-motion";

const links = [
  {
    label: "Dashboard",
    href: "/librarian/dashboard",
    icon: <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Books",
    href: "/librarian/dashboard/books",
    icon: <IconBook2 className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Members",
    href: "/librarian/dashboard/members",
    icon: <IconUsers className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Transactions",
    href: "/librarian/dashboard/transactions",
    icon: <IconExchange className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Profile",
    href: "/librarian/dashboard/profile",
    icon: <IconUserBolt className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Settings",
    href: "/librarian/dashboard/settings",
    icon: <IconSettings className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },
  {
    label: "Logout",
    href: "#",
    icon: <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
  },


];

const Avatar = () => (
  <img
    src="https://assets.aceternity.com/manu.png"
    className="h-7 w-7 shrink-0 rounded-full"
    width={50}
    height={50}
    alt="Avatar"
  />
);

const Logo = () => (
  <a href="#" className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
    <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="font-medium whitespace-pre text-black dark:text-white"
    >
      Acet Labs
    </motion.span>
  </a>
);

const LogoIcon = () => (
  <a href="#" className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
    <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
  </a>
);

export const DashboardContent = () => (
  <div className="flex flex-1">
    <div className="flex h-full w-full flex-1 flex-col gap-2 rounded-tl-2xl border border-chartreuse-yellow-200 bg-white p-2 md:p-10">
      <div className="flex gap-2">
        {[...new Array(4)].map((_, idx) => (
          <div
            key={"first-array-demo-1" + idx}
            className="h-20 w-full animate-pulse rounded-lg bg-chartreuse-yellow-100"
          ></div>
        ))}
      </div>
      <div className="flex flex-1 gap-2">
        {[...new Array(2)].map((_, idx) => (
          <div
            key={"second-array-demo-1" + idx}
            className="h-full w-full animate-pulse rounded-lg bg-chartreuse-yellow-100"
          ></div>
        ))}
      </div>
    </div>
  </div>
);

const LibrarianDashboardPage = () => {
  const [library, setLibrary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", location: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    // Fetch library for the librarian
    const fetchLibrary = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("librarian_token");
        const res = await axios.get("/api/librarian/library", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setLibrary(res.data.library);
      } catch (err) {
        setError("Failed to fetch library info");
      } finally {
        setLoading(false);
      }
    };
    fetchLibrary();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateLibrary = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.post("/api/librarian/library", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLibrary(res.data.library);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create library");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden md:flex-row h-screen bg-chartreuse-yellow-50">
      <Sidebar>
        <SidebarBody className="justify-between gap-10 bg-chartreuse-yellow-100 border-r border-chartreuse-yellow-200">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            <Logo />
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => {
                if (link.label === "Logout") {
                  return (
                    <SidebarLink
                      key={idx}
                      link={link}
                      onClick={(e) => {
                        e.preventDefault();
                        localStorage.removeItem("librarian_token");
                        window.location.href = "/librarian/signin";
                      }}
                    />
                  );
                }
                return <SidebarLink key={idx} link={link} />;
              })}
            </div>
          </div>
          <div>
            <SidebarLink
              link={{
                label: "Manu Arora",
                href: "#",
                icon: <Avatar />,
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex-1 h-full flex items-center justify-center">
        {loading ? (
          <div className="text-center text-chartreuse-yellow-900">Loading...</div>
        ) : library ? (
          <Outlet />
        ) : (
          <form onSubmit={handleCreateLibrary} className="flex flex-col gap-4 max-w-md mx-auto w-full bg-white border border-chartreuse-yellow-200 rounded-xl shadow-lg p-8">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Library Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Enter library name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                type="text"
                placeholder="Enter library location"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>
            {error && (
              <div className="text-red-600 text-sm text-center">{error}</div>
            )}
            <button
              type="submit"
              className={cn(
                "w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150 shadow-lg hover:shadow-xl shadow-[#728b00]/40 hover:shadow-[#728b00]/60",
                creating && "opacity-60 cursor-not-allowed"
              )}
              disabled={creating}
            >
              {creating ? "Creating..." : "Create Library"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LibrarianDashboardPage;
