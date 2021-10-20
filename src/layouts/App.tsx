import { Accordion, AccordionActions, AccordionDetails, AccordionSummary, AppBar, AppBarProps as MuiAppBarProps , Button, CssBaseline, Dialog, DialogContent, DialogTitle, Divider, Drawer, Grid, IconButton, List, ListItem, ListItemIcon, ListItemSecondaryAction, ListItemText, ListSubheader, styled, Tab, Tabs, Toolbar, Typography } from '@material-ui/core';
import { Add, ChevronLeft, ChevronRight, CloudQueueOutlined, DehazeOutlined, DeleteOutlined, EditOutlined, ExpandMoreOutlined, FingerprintOutlined, FlipCameraAndroidOutlined } from '@material-ui/icons';
import { Box } from '@material-ui/system';
import React, { useEffect, useState } from 'react';
import wireLessSvg from "../assets/wireless.svg"
import ConnectionItem from '../components/ConnectionItem';
import { TabPanel } from '../components/TablePanel';
import Connection from '../lib/entity/Connection';
import Subscription from '../lib/entity/Subscription';
import '../styles/App.scss';

// interface AppBarProps extends MuiAppBarProps {
//     open?: boolean;
// }

function tabProps(id: string) {
    return {
        id: `sub-tab-${id}`,
        'aria-controls': `sub-tabpanel-${id}`,
    };
}
// let id = 0;
function App() {
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderBarWidth, setSiderBarWidth] = useState(380);
    const [subscriptionTabs, setSubScriptionTabs] = useState<(Element | JSX.Element)[]>([]);
    const [curPanel, setCurPanel] = useState<{content: (Element | JSX.Element), value: string}>({content: <div>emmmmm</div>, value: ''});
    const [curTabValue, setCurTabValue] = useState('');
    const [connectionItems, setConnectionItems] = useState<(Element | JSX.Element)[]>([]);
    const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
        setCurTabValue(newValue);
    }

    useEffect(() => {
        const connection = new Connection();
        connection.alias = ""
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
    }, [])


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
                        {connectionItems.map(item => item)}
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
                {
                    subscriptionTabs && subscriptionTabs.length ?  (
                        <Box sx={{width: '100%'}}>
                            <Tabs
                                value={curTabValue}
                                onChange={handleTabChange}
                                textColor="secondary"
                                indicatorColor="secondary"
                                aria-label="subscriptions"
                                variant="scrollable"
                                scrollButtons="auto"
                            >
                                {subscriptionTabs.map(st => st)}
                            </Tabs>
                            {curPanel.content}
                        </Box>
                    ) : (
                        <h3>无任何打开的订阅</h3>
                    )
                }
            </Box>
        </div>
    );
}

export default App;

