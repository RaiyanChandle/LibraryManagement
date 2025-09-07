import React from "react";
import { useNavigate } from "react-router-dom";

const roles = [
  {
    key: "librarian",
    title: "Librarian",
    description:
      "Manage books, members, and transactions. Full access to library operations and administration.",
    actions: [
      { label: "Sign In", to: "/librarian/signin" },
    ],
    signupLink: true,
  },
  {
    key: "library",
    title: "Library",
    description:
      "Library account for managing institutional details, analytics, and overall system configuration.",
    actions: [
      { label: "Sign In", to: "/library/signin" },
    ],
  },
  {
    key: "user",
    title: "User",
    description:
      "Access your borrowed books, search the catalog, and interact with the library as a member.",
    actions: [
      { label: "Sign In", to: "/user/signin" },
    ],
  },
];

const SelectRolePage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-chartreuse-yellow-50">
      <div className="w-full max-w-4xl p-6 md:p-12 bg-white border border-chartreuse-yellow-200 rounded-xl shadow-lg flex flex-col md:flex-row gap-8 justify-center">
        {roles.map((role) => (
          <div
            key={role.key}
            className="flex-1 flex flex-col items-center border border-chartreuse-yellow-100 rounded-lg p-6 bg-chartreuse-yellow-100 transition-transform duration-200 ease-in-out shadow hover:shadow-xl hover:scale-105 cursor-pointer"
          >
            <h2 className="text-xl font-semibold text-chartreuse-yellow-700 mb-2 text-center">
              {role.title}
            </h2>
            <p className="text-sm text-chartreuse-yellow-900 mb-6 text-center">
              {role.description}
            </p>
            <div className="flex-1 flex flex-col justify-end w-full min-h-[70px] md:min-h-[110px] gap-2">
              {role.actions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.to)}
                  className="w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-medium transition-all duration-150 border border-chartreuse-yellow-200"
                >
                  {action.label}
                </button>
              ))}
              {role.signupLink && (
                <div className="mt-3 text-sm text-center font-semibold text-chartreuse-yellow-900 bg-chartreuse-yellow-200/60 px-3 py-2 rounded-md">
                  New to system?{' '}
                  <button
                    className="underline text-chartreuse-yellow-700 hover:text-chartreuse-yellow-900"
                    type="button"
                    onClick={() => navigate('/librarian/signup')}
                  >
                    Sign up
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SelectRolePage;
