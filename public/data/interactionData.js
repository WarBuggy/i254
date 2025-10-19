export default {
    modData: [
        {
            dataType: Shared.MOD_STRING.MOD_DATA_TYPE.INTERACTION_DATA,
            name: 'elevator',
            payload: {
                componentList: [
                    {
                        name: 'base',
                        interaction: [
                            {
                                button: 'w',
                                location: 'head',
                            },
                            {
                                button: 's',
                                location: 'ground',
                            },
                        ],
                    },
                ],
            },
        },
        {
            dataType: Shared.MOD_STRING.MOD_DATA_TYPE.INTERACTION_DATA,
            name: 'cell',
            payload: {
                componentList: [
                    {
                        name: 'controlPanel',
                        interaction: [
                            {
                                button: 'e',
                                location: 'head',
                            },
                        ],
                    },
                ],
            },
        },
        {
            dataType: Shared.MOD_STRING.MOD_DATA_TYPE.INTERACTION_DATA,
            name: 'prompt',
            payload: {
                textColorR: 236, // duplicated in prompt graphic
                textColorG: 236, // duplicated in prompt graphic
                textColorB: 236, // duplicated in prompt graphic
                fontSize: 32, // font size in px
                borderWidth: 64,
                borderHeight: 64,
                marginLeft: 8,
                marginRight: 8,
                marginTop: 8,
                marginBottom: 8,
                borderImage: 'asset/misc/interactionPrompt.svg',
                location: {
                    head: { offsetX: 0, offsetY: -164, panelAlign: 'center' },
                    ground: { offsetX: 0, offsetY: 180, panelAlign: 'center' },
                    left: { offsetX: -40, offsetY: 0, panelAlign: 'right' },
                    right: { offsetX: 40, offsetY: 0, panelAlign: 'left' },
                },
            },
        },
    ],
}