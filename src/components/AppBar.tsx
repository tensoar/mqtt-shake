import React from "react";
import { AppBar as MuiAppBar, AppBarProps as MuiAppBarProps , Divider, Drawer, IconButton, styled, Toolbar, Typography } from '@material-ui/core';

interface AppBarProps extends MuiAppBarProps {
    open?: boolean;
    siderBarWidth: number;
}

export default styled(MuiAppBar, {
        shouldForwardProp: (prop) => prop !== 'open',
    })<AppBarProps>(({ theme, open, siderBarWidth }) => ({
    transition: theme.transitions.create(['margin', 'width'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
        width: `calc(100% - ${siderBarWidth}px)`,
        marginLeft: `${siderBarWidth}px`,
        transition: theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.easeOut,
            duration: theme.transitions.duration.enteringScreen,
        }),
    }),
}));
