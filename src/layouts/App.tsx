import { Accordion, AccordionActions, AccordionDetails, AccordionSummary, AppBar, AppBarProps as MuiAppBarProps , Button, CssBaseline, Divider, Drawer, Grid, IconButton, List, ListItem, ListItemIcon, ListItemSecondaryAction, ListItemText, ListSubheader, styled, Tab, Tabs, Toolbar, Typography } from '@material-ui/core';
import { Add, ChevronLeft, ChevronRight, CloudQueueOutlined, DehazeOutlined, DeleteOutlined, EditOutlined, ExpandMoreOutlined, FingerprintOutlined, FlipCameraAndroidOutlined } from '@material-ui/icons';
import { Box } from '@material-ui/system';
import React, { useEffect, useState } from 'react';
import wireLessSvg from "../assets/wireless.svg"
import { TabPanel } from '../components/TablePanel';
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
let id = 0;
function App() {
    const [siderBarOpen, setSiderBarOpen] = useState(true);
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderBarWidth, setSiderBarWidth] = useState(380);
    const [subscriptionTabs, setSubScriptionTabs] = useState<{tab: (Element | JSX.Element), panel: (Element | JSX.Element)}[]>([]);
    const [curTabValue, setCurTabValue] = useState('');

    const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
        setCurTabValue(newValue);
        console.log('curTabValue111 = ', curTabValue)
    }

    const addOrOpenSubscription = (subscription: Subscription) => {
        console.log('curTabValue = ', curTabValue)
        setSubScriptionTabs(tabs => [...tabs, {
            tab: <Tab value={subscription.id} label={subscription.alias || subscription.topic} {...tabProps(subscription.id)} />,
            panel: <TabPanel value={curTabValue} index={subscription.id}>
                <h3>{subscription.id}</h3>
            </TabPanel>
        }]);
        setCurTabValue(__ => subscription.id);
    }

    useEffect(() => {
        setInterval(() => {
            const sub = new Subscription();
            sub.id = `${++id}`;
            sub.topic = sub.id;
            setCurTabValue(__ => sub.id);
            addOrOpenSubscription(sub);
            console.log('curTabValue = ', curTabValue)
        }, 5 * 1000);
    }, [])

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
                                {subscriptionTabs.map(sp => sp.tab)}
                            </Tabs>
                            {subscriptionTabs.map(sp => sp.panel)}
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

