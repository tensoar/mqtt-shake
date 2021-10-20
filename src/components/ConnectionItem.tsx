import React, { useEffect, useState } from "react";

import { Accordion, AccordionActions, AccordionDetails, AccordionSummary, Dialog, DialogContent, DialogTitle, Grid, IconButton, ListItem, ListItemText, Typography } from "@material-ui/core";
import { Add, CloudQueueOutlined, DeleteOutlined, EditOutlined, ExpandMoreOutlined } from "@material-ui/icons";

import SubscriptionItem from "./SubscriptionItem";

type ConnectionProps = {
    connectionId: string;
}

export default function ConnectionItem(props: ConnectionProps) {
    const [addSubDialogOpen, setAddSubDialogOpen] = useState(false);
    const [subscriptionItems, setSubscriptionItems] = useState<(Element | JSX.Element)[]>([]);

    useEffect(() => {
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId='' />]);
    }, [])

    return (
        <div>
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreOutlined />}   
                >
                    <Grid container>
                        <Grid item xs={12}>
                            <Typography noWrap>{props.connectionId}</Typography>
                        </Grid>
                        <Grid item>
                            <AccordionActions>
                                <IconButton edge="end" aria-label="add" size="small" onClick={(e) => {
                                    e.stopPropagation();
                                    alert('delete');
                                }}>
                                    <CloudQueueOutlined />
                                </IconButton>
                                <IconButton edge="end" aria-label="add" size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setAddSubDialogOpen(true);
                                    }}
                                >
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
                    {subscriptionItems.map(si => si)}
                </AccordionDetails>
            </Accordion>
            <Dialog open={addSubDialogOpen} onClose={(() => setAddSubDialogOpen(false))}>
                <DialogTitle>Add Subscription</DialogTitle>
                <DialogContent>
                    lllll
                </DialogContent>
            </Dialog>
        </div>
    )
}

function setAddSubDialogOpen(arg0: boolean) {
    throw new Error("Function not implemented.");
}
