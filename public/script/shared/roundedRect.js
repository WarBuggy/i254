export class RoundedRect {
    static DEFAULT_BACKGROUND_COLOR = 'rgba(0, 0, 0, 0.5)';

    constructor(input) {
        const { data, promptData, } = input;
        this.spritePath = {
            roundedCorner: data.roundedCorner,
            lineThickness: data.lineThickness,
        }
        this.originalLineThickness = data.originalLineThickness;
        this.rectList = {};
        this.sizeList = {
            prompt: { width: promptData.borderWidth, height: promptData.borderHeight, },
        };
    }

    async loadAllSprite() {
        this.roundedCornerImg =
            await Shared.loadImage({ src: this.spritePath.roundedCorner, });
        this.lineThicknessImg =
            await Shared.loadImage({ src: this.spritePath.lineThickness, });

        this.rectList.prompt =
            (await this.createBitmap({
                rectWidth: this.sizeList.prompt.width,
                rectHeight: this.sizeList.prompt.height,
            })).bitmap;
    }

    createCornerData(input) {
        const { cornerWidth, cornerHeight, rectWidth, rectHeight, } = input;
        const x = 0;
        const y = 0;

        const topLeftCorner = {
            x,
            y,
            width: cornerWidth,
            height: cornerHeight,
            img: this.roundedCornerImg,
            flipX: false,
            flipY: false,
        };

        const topRightCorner = {
            x: rectWidth - cornerWidth,
            y,
            width: cornerWidth,
            height: cornerHeight,
            img: this.roundedCornerImg,
            flipX: true,
            flipY: false,
        };

        const bottomLeftCorner = {
            x,
            y: rectHeight - cornerHeight,
            width: cornerWidth,
            height: cornerHeight,
            img: this.roundedCornerImg,
            flipX: false,
            flipY: true,
        };

        const bottomRightCorner = {
            x: rectWidth - cornerWidth,
            y: rectHeight - cornerHeight,
            width: cornerWidth,
            height: cornerHeight,
            img: this.roundedCornerImg,
            flipX: true,
            flipY: true,
        };

        return { topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner };
    }

    computeFinalSize(input) {
        let { rectWidth, rectHeight, cornerWidth, cornerHeight, } = input;
        rectWidth = Math.round(rectWidth);
        rectHeight = Math.round(rectHeight);
        if (!cornerWidth && !cornerHeight) {
            const size = Math.round(0.1 * Math.min(rectWidth, rectHeight));
            cornerWidth = size;
            cornerHeight = size;
        } else if (!cornerWidth) {
            cornerWidth = cornerHeight;
        } else if (!cornerHeight) {
            cornerHeight = cornerWidth;
        }
        cornerWidth = Math.round(cornerWidth);
        cornerHeight = Math.round(cornerHeight);
        return { rectWidth, rectHeight, cornerWidth, cornerHeight, };
    }

    createLinePattern(input) {
        const { cornerHeight, ctx, } = input;
        const { lineThicknessImg } = this;
        const scale = lineThicknessImg.height / cornerHeight;
        const scaledWidth = Math.max(1, lineThicknessImg.width / scale);

        // Create an offscreen canvas to scale the line thickness image vertically
        const tempCanvas = new OffscreenCanvas(scaledWidth, cornerHeight);
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(lineThicknessImg, 0, 0, scaledWidth, cornerHeight);
        const linePattern = ctx.createPattern(tempCanvas, 'repeat-x');

        return { linePattern };
    }

    async createBitmap(input) {
        const { rectWidth, rectHeight, cornerWidth, cornerHeight } =
            this.computeFinalSize(input);
        const backgroundColor = input.backgroundColor ?? RoundedRect.DEFAULT_BACKGROUND_COLOR;

        const offscreen = new OffscreenCanvas(rectWidth, rectHeight);
        const ctx = offscreen.getContext('2d');

        // Draw background
        this.drawBackground({ ctx, rectWidth, rectHeight, cornerWidth, cornerHeight, backgroundColor });

        // Create line pattern
        const { linePattern } = this.createLinePattern({ cornerHeight, ctx });

        // Draw all four lines
        this.drawAllLines(ctx, linePattern, rectWidth, rectHeight, cornerWidth, cornerHeight);

        // Draw corners
        const cornerList = this.createCornerData({ cornerWidth, cornerHeight, rectWidth, rectHeight });
        for (const corner of Object.values(cornerList)) {
            ctx.save();
            ctx.translate(
                corner.x + (corner.flipX ? corner.width : 0),
                corner.y + (corner.flipY ? corner.height : 0)
            );
            ctx.scale(corner.flipX ? -1 : 1, corner.flipY ? -1 : 1);
            ctx.drawImage(corner.img, 0, 0, corner.width, corner.height);
            ctx.restore();
        }

        // Convert to ImageBitmap
        const bitmap = await createImageBitmap(offscreen);
        return { bitmap };
    }

    drawBackground(input) {
        const { ctx, rectWidth, rectHeight, cornerWidth, cornerHeight, backgroundColor } = input;

        ctx.save();
        ctx.beginPath();

        ctx.moveTo(cornerWidth, 0);

        ctx.lineTo(rectWidth - cornerWidth, 0);
        ctx.quadraticCurveTo(rectWidth, 0, rectWidth, cornerHeight);

        ctx.lineTo(rectWidth, rectHeight - cornerHeight);
        ctx.quadraticCurveTo(rectWidth, rectHeight, rectWidth - cornerWidth, rectHeight);

        ctx.lineTo(cornerWidth, rectHeight);
        ctx.quadraticCurveTo(0, rectHeight, 0, rectHeight - cornerHeight);

        ctx.lineTo(0, cornerHeight);
        ctx.quadraticCurveTo(0, 0, cornerWidth, 0);

        ctx.closePath();
        ctx.fillStyle = backgroundColor;
        ctx.fill();
        ctx.restore();
    }

    drawAllLines(ctx, linePattern, rectWidth, rectHeight, cornerWidth, cornerHeight) {
        // Top line
        ctx.save();
        ctx.fillStyle = linePattern;
        ctx.fillRect(cornerWidth, 0, rectWidth - 2 * cornerWidth, cornerHeight);
        ctx.restore();

        // Bottom line
        ctx.save();
        ctx.translate(0, rectHeight);
        ctx.scale(1, -1);
        ctx.fillStyle = linePattern;
        ctx.fillRect(cornerWidth, 0, rectWidth - 2 * cornerWidth, cornerHeight);
        ctx.restore();

        // Left line
        ctx.save();
        ctx.translate(0, rectHeight - cornerHeight);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = linePattern;
        ctx.fillRect(0, 0, rectHeight - 2 * cornerHeight, cornerWidth);
        ctx.restore();

        // Right line
        ctx.save();
        ctx.translate(rectWidth, cornerHeight);
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = linePattern;
        ctx.fillRect(0, 0, rectHeight - 2 * cornerHeight, cornerWidth);
        ctx.restore();
    }
}