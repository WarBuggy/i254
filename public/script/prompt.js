export class PromptManager {
    static FONT = 'NotoSans';

    constructor(input) {
        const { promptData, } = input;
        this.promptData = promptData;
        console.log(this.promptData);
        this.promptList = [];
    }

    async loadImage(input) {
        this.borderImage =
            await Shared.loadImage({ src: this.promptData.borderImage, });
    }

    setPromptList(input) {
        const { interactableList, player, } = input;
        this.promptList = [];
        if (interactableList.length < 1) {
            return;
        }
        const promptDataList = [];
        for (const interaction of interactableList) {
            for (const data of interaction.interaction) {
                promptDataList.push(data);
            }
        }
        this.panelList = this.getPanelList({ promptDataList, }).result;
        for (const [location, panel] of Object.entries(this.panelList)) {
            const { width, height, } = this.calculatePanelSize({ panel, });
            this.setPanelPosition({ panel, width, height, location, player, });
            const { panelPromptList, } = this.getPanelPromptList({ panel, });
            this.promptList.push(...panelPromptList);
        }
    }

    getPanelList(input) {
        const { promptDataList, } = input;
        const result = {};
        for (const interaction of promptDataList) {
            const loc = interaction.location;

            if (!result[loc]) {
                result[loc] = { textList: [], };
            }

            result[loc].textList.push(interaction.button);
        }
        return { result, };
    }

    calculatePanelSize(input) {
        const { panel, } = input;
        const width = panel.textList.reduce(
            (sum) => sum + this.promptData.borderWidth +
                this.promptData.marginLeft + this.promptData.marginRight,
            0
        );
        const height = this.promptData.borderHeight +
            this.promptData.marginTop + this.promptData.marginBottom;
        return { width, height, };
    }

    setPanelPosition(input) {
        const { panel, width, height, location, player, } = input;

        const locData = this.promptData.location[location] || this.promptData.location.head;
        const panelAlign = locData.panelAlign || 'center';
        const offsetX = locData.offsetX || 0;
        const offsetY = locData.offsetY || 0;

        // Compute horizontal start position based on panelAlign
        let startX;
        switch (panelAlign) {
            case 'left':
                startX = player.interactionX + offsetX - width;
                break;
            case 'right':
                startX = player.interactionX + offsetX;
                break;
            case 'center':
            default:
                startX = player.interactionX + offsetX - width / 2;
                break;
        }

        // Compute vertical center position based on location
        const centerY = player.promptY + offsetY;

        // Store computed panel data
        panel.startX = startX;
        panel.centerY = centerY;
        panel.align = panelAlign;
    }

    getPanelPromptList(input) {
        const { panel, } = input;
        const panelPromptList = [];

        let cursorX = panel.startX; // start drawing from panel left
        const centerY = panel.centerY;

        for (const button of panel.textList) {
            const borderX = cursorX + this.promptData.marginLeft;
            const borderY = centerY - (this.promptData.borderHeight +
                this.promptData.marginTop + this.promptData.marginBottom) / 2;

            const textX = borderX + this.promptData.borderWidth / 2;
            const textY = borderY + this.promptData.borderHeight / 2;

            panelPromptList.push({
                button,
                borderX,
                borderY,
                borderWidth: this.promptData.borderWidth,
                borderHeight: this.promptData.borderHeight,
                borderImage: this.borderImage,
                textX,
                textY,
                textColorR: this.promptData.textColorR,
                textColorG: this.promptData.textColorG,
                textColorB: this.promptData.textColorB,
                font: PromptManager.FONT,
                fontSize: this.promptData.fontSize,
                textAlign: 'center',
                textBaseline: 'middle',

            });

            // Move cursor for next prompt (include width + horizontal margins)
            cursorX += this.promptData.borderWidth +
                this.promptData.marginLeft + this.promptData.marginRight;
        }

        return { panelPromptList, };
    }
}