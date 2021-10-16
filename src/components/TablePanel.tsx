import { Box, Typography } from "@material-ui/core";
import React from "react";

interface TabPanelProps {
    children?: React.ReactNode;
    index: string;
    value: string;
}

export function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
    console.log('props = ', props)
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`sub-tabpanel-${index}`}
        aria-labelledby={`sub-tab-${index}`}
        {...other}
      >
        {value === index && (
            {children}
        )}
      </div>
    );
  }
  