import { ListItem, Grid, ListItemText, Typography, IconButton } from "@material-ui/core";
import { DeleteOutlined } from "@material-ui/icons";
import React from "react";

type SubscriptionProps = {
    subscriptionId: string;
}

export default function SubscriptionItem(props: SubscriptionProps) {
    return (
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
    )
}
