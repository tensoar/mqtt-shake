import { Accordion, AccordionActions, AccordionDetails, AccordionSummary, AppBar, AppBarProps as MuiAppBarProps , Button, CssBaseline, Divider, Drawer, Grid, IconButton, List, ListItem, ListItemIcon, ListItemSecondaryAction, ListItemText, ListSubheader, styled, Toolbar, Typography } from '@material-ui/core';
import { Add, ChevronLeft, ChevronRight, CloudQueueOutlined, DehazeOutlined, DeleteOutlined, EditOutlined, ExpandMoreOutlined, FingerprintOutlined, FlipCameraAndroidOutlined } from '@material-ui/icons';
import { Box } from '@material-ui/system';
import React, { useEffect, useState } from 'react';
import wireLessSvg from "../assets/wireless.svg"
import '../styles/App.scss';

// interface AppBarProps extends MuiAppBarProps {
//     open?: boolean;
// }

function App() {
    const [siderBarOpen, setSiderBarOpen] = useState(true);
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderBarWidth, setSiderBarWidth] = useState(380);

    const creteConnectionItem = () => {
        return (
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreOutlined />}   
                >
                    <Grid container>
                        <Grid item xs={12}>
                            <Typography noWrap>L3333333333333333333</Typography>
                        </Grid>
                        <Grid item>
                            <AccordionActions>
                                <IconButton edge="end" aria-label="add" size="small" onClick={(e) => {
                                    e.stopPropagation();
                                    alert('delete');
                                }}>
                                    <CloudQueueOutlined />
                                </IconButton>
                                <IconButton edge="end" aria-label="add" size="small" onClick={() => alert('add')}>
                                    <Add />
                                </IconButton>
                                <IconButton edge="end" aria-label="edit" size="small" onClick={() => alert('edit')}>
                                    <EditOutlined />
                                </IconButton>
                                <IconButton edge="end" aria-label="delete" size="small" onClick={() => alert('delete')}>
                                    <DeleteOutlined />
                                </IconButton>
                            </AccordionActions>
                        </Grid>
                    </Grid>
                    {/* <Typography noWrap> */}
                        
                    {/* </Typography> */}
                    {/* <Box>
                        <IconButton edge="end" aria-label="add" size="small">
                            <Add />
                        </IconButton>
                        <IconButton edge="end" aria-label="edit" size="small">
                            <EditOutlined />
                        </IconButton>
                        <IconButton edge="end" aria-label="delete" size="small">
                            <DeleteOutlined />
                        </IconButton>
                    </Box> */}
                </AccordionSummary>
                <AccordionDetails>
                    <ListItem button>
                        <Grid container>
                            <Grid xs={10} container>
                                <ListItemText>
                                    <Typography noWrap>cmd/dfu/DCB1912101100/online_status!!!!!!!!!!!!</Typography>
                                </ListItemText>
                            </Grid>
                            <Grid justifyContent="right">
                                <IconButton edge="end" aria-label="delete" size="small">
                                    <DeleteOutlined />
                                </IconButton>
                            </Grid>
                        </Grid>
                    </ListItem>
                </AccordionDetails>
            </Accordion>
        )
    }

    return (
        <div style={{display: 'flex', height: '100%'}}>
            <CssBaseline />
            <AppBar
                position="fixed"
                color="inherit"
                sx={{zIndex: (theme) => theme.zIndex.drawer + 1, border: 0, boxShadow: 0}}
            >
                <Toolbar>
                    <img src={wireLessSvg} className="App-wireless" alt="MqttSuber" />
                    <Typography variant="h6" noWrap component="div" style={{marginLeft: 6}}>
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
                <Box sx={{overflow: 'auto', paddingLeft: '2px', paddingRight: '2px'}}>
                    <List subheader={<ListSubheader>GPB</ListSubheader>}>
                        <ListItem button>
                            <ListItemIcon><FingerprintOutlined /></ListItemIcon>
                            <ListItemText>GPB管理</ListItemText>
                        </ListItem>
                    </List>
                    <List subheader={<ListSubheader>Connection</ListSubheader>}>
                        {creteConnectionItem()}
                        {/* <ListItem button>
                            <ListItemIcon><FlipCameraAndroidOutlined /></ListItemIcon>
                            <ListItemText>本地Localhost的MQTT Broker Mosquitto</ListItemText>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="add">
                                    <Add />
                                </IconButton>
                                <IconButton edge="end" aria-label="edit">
                                    <EditOutlined />
                                </IconButton>
                                <IconButton edge="end" aria-label="delete">
                                    <DeleteOutlined />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem> */}
                    </List>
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

