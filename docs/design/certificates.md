# 证书展示规范

前景始终使用真实证书原图，完整展示，点击放大。背景单独制作，用斜侧光和浅景深表现真实原件的材质与尺度。背景仅作艺术衬托，不能作为认证凭据。

## 两种构图

- wide 延伸到标题背后。参考 [浪尖封皮](../../assets/certificates/workshop.png) 和 [RAG 金印](../../assets/certificates/rag.png)。保留原件的字形、图案位置和固有色，标题处留出暗部。
- detail 收在细轨之间。参考 [高级证书徽标](../../assets/certificates/advanced.png) 和 [百炼印章边缘](../../assets/certificates/bailian.png)。让部分主体伸出画面，用局部暗示整体尺度。

每张单独对照真实原件制作。深褐暗部接入星空，香槟金高光只落在纹理上。避免反色、纯抽象波纹、独立虚构奖章和厚重机械装饰。优先检查字形、印章轮廓、边纹与原件是否一致。无法准确还原时选择不含文字的真实细节，未确认时保留深空底。

## 新增与验收

1. 在 index.html 的 .papers.credentials 内沿用现有按钮结构。data-category 写类别，img 的 src 指向原件，alt、span、strong 按原件填写。同步检查打印摘要 .cert-summary。
2. 在 assets/certificates 放入独立背景 PNG。img 的 data-art 填唯一文件名去掉扩展名，data-layout 填 wide 或 detail。无背景时省略 data-art。分类与每六条分页由 awards.js 生成。
3. 先看一张完整页面。确认前景清楚、背景自然渐隐、右侧目录易读，手机上下排列无溢出。逐项检查分类、拖动、编号、目录、原图与获奖作品链接。检查减少动态偏好及 A4 打印。原图公开前确认姓名、编号等信息可公开。
