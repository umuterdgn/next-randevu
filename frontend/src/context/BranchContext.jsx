import { createContext, useContext, useState } from "react";

const BranchContext = createContext();

export const useBranchContext = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error("useBranchContext must be used within a BranchProvider");
  }
  return context;
};

export const BranchProvider = ({ children }) => {
  const [selectedBranch, setSelectedBranchState] = useState(null);

  const setSelectedBranch = (branch) => {
    setSelectedBranchState(branch);
    if (branch?.business_id) {
      sessionStorage.setItem("selectedBranchId", branch.business_id);
    } else {
      sessionStorage.removeItem("selectedBranchId");
    }
  };

  const value = {
    selectedBranch,
    setSelectedBranch,
  };

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
};
