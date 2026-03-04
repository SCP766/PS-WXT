import React from "react";
import { Link } from "react-router-dom";
import bulletOff from "@/assets/images/bullet.jpg";
import menuHeader from "@/assets/images/menu-header.jpg";
import menuBg from "@/assets/images/menu-list-bg.jpg";
import menuFooter from "@/assets/images/menu-end.jpg";
export const PSSidebar = () => {
  const links = [
    { to: "/", label: "Home" },
    { to: "/shady-hints", label: "Shady Hints" },
    { to: "/pmc-calc", label: "PMC Calc" },
    { to: "/bossfight-quick-invite", label: "Bossfight Invite Manager" },
    { to: "/docs", label: "Docs" },
    { to: "/about", label: "About" },
  ];

  return (
    <div>
      <div
        className="h-[45px]"
        style={{
          backgroundImage: `url(${menuHeader}`,
          backgroundRepeat: "no-repeat",
        }}
      />
      <nav
        id="menu"
        className="w-[254px] text-[12px]"
        style={{
          backgroundImage: `url(${menuBg})`,
          backgroundRepeat: "repeat-y",
          margin: 0,
          listStyle: "none",
          fontFamily: "Tahoma, Helvetica, sans-serif",
        }}
      >
        <ul className="list-none p-0 m-0">
          {links.map((link) => (
            <li key={link.to} className="m-0 mb-[2px] h-[22px] pl-[20px]">
              <Link
                to={link.to}
                className="flex flex-row items-center cursor-pointer no-underline"
                style={{
                  color: "#141207",
                  backgroundImage: `url(${bulletOff})`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "10px 7px",
                  padding: "5px 0 0 25px",
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div
        className="h-[45px]"
        style={{
          backgroundImage: `url(${menuFooter}`,
          backgroundRepeat: "no-repeat",
        }}
      />
    </div>
  );
};
