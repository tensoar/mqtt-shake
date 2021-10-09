import { AppBar, AppBarProps as MuiAppBarProps , Button, CssBaseline, Divider, Drawer, IconButton, styled, Toolbar, Typography } from '@material-ui/core';
import { Add, ChevronLeft, ChevronRight, DehazeOutlined } from '@material-ui/icons';
import { Box } from '@material-ui/system';
import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.svg';
// import AppBar from '../components/AppBar';
import DrawerHeader from '../components/DrawerHeader';
import Main from '../components/Main';
import '../styles/App.scss';

// interface AppBarProps extends MuiAppBarProps {
//     open?: boolean;
// }

function App() {
    const [siderBarOpen, setSiderBarOpen] = useState(true);
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderBarWidth, setSiderBarWidth] = useState(260);

    return (
        <div style={{display: 'flex', height: '100%'}}>
            <CssBaseline />
            <AppBar
                position="fixed"
                color="inherit"
                sx={{zIndex: (theme) => theme.zIndex.drawer + 1, border: 0, boxShadow: 0}}
            >
                <Toolbar>
                    <Typography variant="h6" noWrap component="div">
                        MqttSuber
                    </Typography>
                </Toolbar>
            </AppBar>
            <Drawer
                variant="permanent"
                sx={{
                    width: siderBarWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: siderBarWidth,
                        boxSizing: 'border-box',
                    },
                }}
            >
                <Toolbar />
                <Box sx={{overflow: 'auto', paddingLeft: '2px', paddingRight: '2px'}}>
                    <Box sx={{paddingLeft: '15px', paddingRight: '15px'}}>
                        <Button variant="contained" endIcon={<Add />} fullWidth>
                            New Connection
                        </Button>
                    </Box>
                </Box>
            </Drawer>
            <Box
                component="main"
                sx={{
                    flexGrow: 0,
                    p: 1,
                    backgroundColor: '#E3F2FD',
                    border: '25px',
                    borderRadius: '20px'
                }}
                width='100%'
                height='100vh'
            >
                <Toolbar />
            </Box>
        </div>
    );

    // const AppBar = styled(MuiAppBar, {
    //     shouldForwardProp: (prop) => prop !== 'open',
    //   })<AppBarProps>(({ theme, open }) => ({
    //     transition: theme.transitions.create(['margin', 'width'], {
    //         easing: theme.transitions.easing.sharp,
    //         duration: theme.transitions.duration.leavingScreen,
    //     }),
    //     ...(open && {
    //         width: `calc(100% - ${siderBarWidth}px)`,
    //         marginLeft: `${siderBarWidth}px`,
    //         transition: theme.transitions.create(['margin', 'width'], {
    //             easing: theme.transitions.easing.easeOut,
    //             duration: theme.transitions.duration.enteringScreen,
    //         }),
    //     }),
    // }));
    

    // return (
    //     <div style={{display: 'flex'}}>
    //         <AppBar
    //             open={siderBarOpen}
    //             siderBarWidth={siderBarWidth}
    //         >
    //             <Toolbar>
    //                 <IconButton
    //                     color="inherit"
    //                     aria-label="open sider bar"
    //                     onClick={() => setSiderBarOpen(true)}
    //                     edge="start"
    //                     sx={{mr: 2, ...(siderBarOpen && {display: 'none'})}}
    //                 >
    //                     <DehazeOutlined />
    //                 </IconButton>
    //                 <Typography variant="h6" noWrap component="div">
    //                     {titleText}
    //                 </Typography>
    //             </Toolbar>
    //         </AppBar>
    //         <Drawer
    //             sx={{
    //                 width: siderBarWidth,
    //                 flexShrink: 0,
    //                 '& .MuiDrawer-paper': {
    //                     width: siderBarWidth,
    //                     boxSizing: 'border-box',
    //                 },
    //             }}
    //             variant="persistent"
    //             anchor="left"
    //             open={siderBarOpen}
    //         >
    //             <DrawerHeader>
    //                 <IconButton onClick={() => setSiderBarOpen(false)}>
    //                     <ChevronLeft />
    //                 </IconButton>
    //             </DrawerHeader>
    //             <Divider />
    //         </Drawer>
    //         <Main
    //             open={siderBarOpen}
    //             siderBarWidth={siderBarWidth}
    //         >
    //             <DrawerHeader />
    //             <p>fopr32otr4o3t43t43ti430t5</p>
    //         </Main>
    //     </div>
    // );
}

export default App;

