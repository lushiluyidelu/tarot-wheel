/*
================================================================================
【重要提示】本项目需用户自行下载塔罗牌图片资源，图片路径要求：
- 卡牌背面图：/images/back/back1.png ~ /images/back/back7.png（至少7张循环使用）
- 卡牌正面图：/images/front/[卡牌id].png
  例如：/images/front/00-TheFool.png、/images/front/Cups-01.png

所有图片路径仅为示例，需用户根据实际文件结构调整
================================================================================
*/

/**
 * 塔罗牌完整数据集 - 78张牌
 * 包含大阿卡纳22张 + 小阿卡纳56张
 * 每张牌包含：id、中文名称、英文名称、关键词、正位解读、逆位解读
 */

const TAROT_DATA = {
    // ==================== 大阿卡纳 (Major Arcana) ====================
    major: [
        {
            id: '00-TheFool',
            nameCN: '愚者',
            nameEN: 'The Fool',
            keywords: ['冒险', '新开始', '纯真', '自由'],
            upright: '愚者代表新的旅程与冒险精神。正位时，你正处于一个全新阶段的起点，充满无限可能性。保持开放的心态，勇敢迈出第一步，不要被过去的经验束缚。这是一个充满希望的时刻。',
            reversed: '愚者逆位暗示着鲁莽行事或缺乏规划。你可能过于冲动地做出决定，或者害怕改变而停滞不前。需要重新审视你的行动，确保有充分的准备再开始新的冒险。'
        },
        {
            id: '01-TheMagician',
            nameCN: '魔术师',
            nameEN: 'The Magician',
            keywords: ['创造', '技能', '意志力', '行动'],
            upright: '魔术师象征着创造力和行动力。正位时，你拥有实现目标所需的所有资源和技能。现在是付诸行动的最佳时机，相信自己的能力，将想法转化为现实。',
            reversed: '魔术师逆位可能意味着欺骗或技能的滥用。你可能没有充分利用自己的才能，或者正在被他人误导。需要重新审视你的动机和方法。'
        },
        {
            id: '02-TheHighPriestess',
            nameCN: '女祭司',
            nameEN: 'The High Priestess',
            keywords: ['直觉', '神秘', '内在智慧', '潜意识'],
            upright: '女祭司代表内在智慧和直觉力量。正位时，应该倾听内心的声音，而不是仅依赖外在的逻辑分析。现在是静心反思的好时机，让直觉引导你的决策。',
            reversed: '女祭司逆位暗示忽视直觉或秘密被揭露。你可能过于依赖理性而忽略了内在的指引，或者某些隐藏的信息即将浮出水面。'
        },
        {
            id: '03-TheEmpress',
            nameCN: '女皇',
            nameEN: 'The Empress',
            keywords: ['丰饶', '母性', '自然', '创造'],
            upright: '女皇象征丰饶与创造力。正位时，生活将充满丰盛与美好，无论是物质上的收获还是创意上的突破。这是滋养自己和他人、享受生活美好的时期。',
            reversed: '女皇逆位可能意味着创造力受阻或依赖过度。你可能过度关注物质层面而忽视了精神需求，或者在某个创造性项目中遇到了障碍。'
        },
        {
            id: '04-TheEmperor',
            nameCN: '皇帝',
            nameEN: 'The Emperor',
            keywords: ['权威', '结构', '领导', '稳定'],
            upright: '皇帝代表权威与稳定。正位时，是建立秩序和结构的好时机。你具有掌控局面的能力，可以制定明确的计划和规则。保持坚定和自律，将带来成功。',
            reversed: '皇帝逆位暗示过度控制或权威滥用。你可能过于僵化或专制，或者缺乏必要的纪律。需要找到平衡，既保持秩序又允许灵活性。'
        },
        {
            id: '05-TheHierophant',
            nameCN: '教皇',
            nameEN: 'The Hierophant',
            keywords: ['传统', '教导', '信仰', '精神指引'],
            upright: '教皇象征传统智慧和精神指引。正位时，遵循既定的规则和传统可能会带来益处。寻求导师的指导或学习新的知识将有助于你的成长。',
            reversed: '教皇逆位意味着挑战传统或打破常规。你可能需要走出舒适区，建立自己的信念体系，而不是盲目遵循他人的教导。'
        },
        {
            id: '06-TheLovers',
            nameCN: '恋人',
            nameEN: 'The Lovers',
            keywords: ['爱情', '选择', '和谐', '价值观'],
            upright: '恋人牌代表爱情与重要选择。正位时，可能面临关乎价值观的重要决定。在感情方面，这是和谐美满的时期；在其他领域，需要做出真诚的选择。',
            reversed: '恋人逆位暗示关系中的不和谐或错误选择。你可能面临价值观的冲突，或在关系中感到失衡。需要重新审视你的决定和承诺。'
        },
        {
            id: '07-TheChariot',
            nameCN: '战车',
            nameEN: 'The Chariot',
            keywords: ['胜利', '意志', '控制', '进取'],
            upright: '战车象征胜利与前进。正位时，凭借坚定的意志和决心，你将克服障碍取得成功。保持专注，掌控方向，勇往直前，胜利就在前方。',
            reversed: '战车逆位意味着失去控制或方向迷失。你可能感到无力或缺乏前进的动力，需要重新找回你的决心和方向感。'
        },
        {
            id: '08-Strength',
            nameCN: '力量',
            nameEN: 'Strength',
            keywords: ['勇气', '耐心', '内在力量', '温和'],
            upright: '力量牌代表内在的勇气和韧性。正位时，你有足够的力量克服眼前的困难。保持耐心和温和的态度，用内心的勇气而非外在的强力来解决问题。',
            reversed: '力量逆位暗示缺乏自信或内在软弱。你可能正在怀疑自己的能力，或者需要培养更多的耐心和自我控制。'
        },
        {
            id: '09-TheHermit',
            nameCN: '隐士',
            nameEN: 'The Hermit',
            keywords: ['孤独', '内省', '智慧', '指引'],
            upright: '隐士象征内省和寻求智慧。正位时，需要独处和反思。这是向内探索、寻找答案的时期。不要急于行动，先找到内心的真理。',
            reversed: '隐士逆位可能意味着过度孤立或拒绝帮助。你可能过于封闭自己，或者需要走出独处，与他人建立联系。'
        },
        {
            id: '10-WheelOfFortune',
            nameCN: '命运之轮',
            nameEN: 'Wheel of Fortune',
            keywords: ['命运', '转变', '机遇', '循环'],
            upright: '命运之轮代表生命的循环与转变。正位时，好运即将来临，命运的齿轮正在转向有利的位置。这是抓住机遇的好时机，接受改变，顺应命运的流转。',
            reversed: '命运之轮逆位暗示运势低迷或抗拒改变。你可能面临不顺遂的时期，但记住这只是暂时的。学会接受变化，不要过于执着于现状。'
        },
        {
            id: '11-Justice',
            nameCN: '正义',
            nameEN: 'Justice',
            keywords: ['公正', '真相', '因果', '平衡'],
            upright: '正义牌象征公正与真相。正位时，事情将得到公平的处理，真相将显现。诚实面对自己，做出公正的决定，因果法则正在发挥作用。',
            reversed: '正义逆位可能意味着不公正或逃避责任。你可能面临不公平的情况，或者自己没有诚实面对某些问题。需要正视真相，承担责任。'
        },
        {
            id: '12-TheHangedMan',
            nameCN: '倒吊人',
            nameEN: 'The Hanged Man',
            keywords: ['牺牲', '等待', '新视角', '放下'],
            upright: '倒吊人代表暂停与牺牲。正位时，需要暂时停下来，从不同的角度看待问题。通过放下和等待，你将获得新的洞察。这不是停滞，而是必要的过渡。',
            reversed: '倒吊人逆位暗示拒绝改变或无谓的牺牲。你可能固执地坚持旧的方式，或者正在做出没有意义的付出。需要学会放手。'
        },
        {
            id: '13-Death',
            nameCN: '死神',
            nameEN: 'Death',
            keywords: ['转变', '结束', '重生', '放下'],
            upright: '死神牌象征深刻的转变与重生。正位时，某个阶段即将结束，为新的开始腾出空间。不要恐惧结束，这是生命自然循环的一部分。拥抱改变，迎接新生。',
            reversed: '死神逆位意味着抗拒改变或停滞不前。你可能无法放下过去，阻碍了新的可能性。学会接受结束，才能迎来新的开始。'
        },
        {
            id: '14-Temperance',
            nameCN: '节制',
            nameEN: 'Temperance',
            keywords: ['平衡', '调和', '耐心', '适度'],
            upright: '节制代表平衡与和谐。正位时，需要在各个方面找到平衡点。保持耐心，调和不同的元素，循序渐进地前进。温和而持续的努力将带来成果。',
            reversed: '节制逆位暗示失衡或缺乏耐心。你可能过度投入某个方面而忽视其他，或者急于求成。需要重新找回生活的平衡。'
        },
        {
            id: '15-TheDevil',
            nameCN: '恶魔',
            nameEN: 'The Devil',
            keywords: ['束缚', '欲望', '物质', '诱惑'],
            upright: '恶魔牌象征束缚与诱惑。正位时，可能感受到物质欲望的束缚。认识到这些限制的存在，但你有能力挣脱它们。审视你的依附和执念。',
            reversed: '恶魔逆位意味着打破束缚或释放自己。你正在或即将摆脱某种限制，获得自由。这是解脱和觉醒的时刻，拥抱新获得的自由。'
        },
        {
            id: '16-TheTower',
            nameCN: '高塔',
            nameEN: 'The Tower',
            keywords: ['突变', '崩塌', '觉醒', '解放'],
            upright: '高塔代表突如其来的改变。正位时，可能经历意外的转变或结构的崩塌。虽然看似混乱，但这可能是必要的觉醒。接受变化，新的基础将被建立。',
            reversed: '高塔逆位暗示抗拒改变或延迟的崩塌。你可能试图维持不稳固的结构，但改变终将发生。与其恐惧，不如主动拥抱必要的转变。'
        },
        {
            id: '17-TheStar',
            nameCN: '星星',
            nameEN: 'The Star',
            keywords: ['希望', '灵感', '治愈', '平静'],
            upright: '星星象征希望与治愈。正位时，经过动荡后迎来平静与希望。这是疗愈和重生的时期，保持信心，灵感将如星光般照耀你的道路。',
            reversed: '星星逆位可能意味着失去希望或缺乏信心。你可能感到迷茫或失望，但星光依然存在。重新找回内心的希望之光。'
        },
        {
            id: '18-TheMoon',
            nameCN: '月亮',
            nameEN: 'The Moon',
            keywords: ['幻象', '直觉', '恐惧', '未知'],
            upright: '月亮牌代表幻象与深层直觉。正位时，可能面对模糊不明的情况或内心的恐惧。信任你的直觉，穿越幻象，真相将在月光下显现。',
            reversed: '月亮逆位意味着清晰或克服恐惧。你正在走出迷茫，看清事物的本质。内心的恐惧正在消退，真实将展露。'
        },
        {
            id: '19-TheSun',
            nameCN: '太阳',
            nameEN: 'The Sun',
            keywords: ['喜悦', '成功', '活力', '光明'],
            upright: '太阳象征光明与喜悦。正位时，一切充满希望和活力。这是成功和幸福的时期，敞开心扉接受生活的馈赠，阳光照耀着你的道路。',
            reversed: '太阳逆位可能意味着暂时的阴霾或过度乐观。你可能忽视了某些现实问题，或者经历短暂的低谷。记住阳光终会再次照耀。'
        },
        {
            id: '20-Judgement',
            nameCN: '审判',
            nameEN: 'Judgement',
            keywords: ['觉醒', '重生', '召唤', '评估'],
            upright: '审判牌代表觉醒与召唤。正位时，是回顾过去、做出重要决定的时刻。听从内心的召唤，接受生命的审判，准备好迎接更高层次的自己。',
            reversed: '审判逆位暗示拒绝召唤或自我怀疑。你可能逃避必要的改变，或对自己的判断感到不确定。勇敢面对内在的召唤。'
        },
        {
            id: '21-TheWorld',
            nameCN: '世界',
            nameEN: 'The World',
            keywords: ['完成', '圆满', '成就', '整合'],
            upright: '世界牌象征圆满与完成。正位时，一个重要的周期即将完成，你将获得圆满的结果。这是庆祝成就的时刻，同时也为新的旅程做好准备。',
            reversed: '世界逆位可能意味着未完成的循环或缺乏圆满感。你可能感到某些事情尚未结束，或者需要继续努力才能达到目标。'
        }
    ],

    // ==================== 小阿卡纳 (Minor Arcana) ====================
    minor: {
        // 权杖牌组 (Wands) - 火元素，代表行动、热情、创造力
        wands: [
            { id: 'Wands-01', nameCN: '权杖一', nameEN: 'Ace of Wands', keywords: ['新机会', '灵感', '潜力'], upright: '权杖一代表新的机遇与灵感火花。一个充满潜力的新开始正在等待你，抓住这股热情，勇敢地开始新的冒险。', reversed: '权杖一逆位暗示机会受阻或缺乏动力。你可能错过了某个机会，或者感到行动力不足。需要重新点燃内心的火焰。' },
            { id: 'Wands-02', nameCN: '权杖二', nameEN: 'Two of Wands', keywords: ['规划', '选择', '愿景'], upright: '权杖二象征规划与展望。你正在为未来做准备，评估不同的可能性。现在是制定长远计划的好时机。', reversed: '权杖二逆位可能意味着恐惧改变或计划受阻。你可能不敢迈出舒适区，或者在规划方面遇到困难。' },
            { id: 'Wands-03', nameCN: '权杖三', nameEN: 'Three of Wands', keywords: ['扩展', '远见', '进展'], upright: '权杖三代表扩展与进展。你的计划正在向前推进，视野开阔，期待着更广阔的未来。保持远见，迎接即将到来的成果。', reversed: '权杖三逆位暗示进展受阻或视野受限。你可能感到计划执行困难，或者需要重新调整目标。' },
            { id: 'Wands-04', nameCN: '权杖四', nameEN: 'Four of Wands', keywords: ['庆祝', '稳定', '成就'], upright: '权杖四象征庆祝与稳定。这是庆祝小成就、享受安定成果的时期。家庭或事业上的努力正在开花结果。', reversed: '权杖四逆位可能意味着缺乏稳定或庆祝推迟。你可能感到根基不稳，或者在等待某个成果的确认。' },
            { id: 'Wands-05', nameCN: '权杖五', nameEN: 'Five of Wands', keywords: ['冲突', '竞争', '挑战'], upright: '权杖五代表竞争与挑战。你可能面临一些冲突或竞争，但这也是成长的机会。勇敢面对，从挑战中学习。', reversed: '权杖五逆位暗示冲突缓解或逃避竞争。你可能正在解决争端，或者选择避开不必要的对抗。' },
            { id: 'Wands-06', nameCN: '权杖六', nameEN: 'Six of Wands', keywords: ['胜利', '荣耀', '认可'], upright: '权杖六象征胜利与荣耀。你的努力得到认可，正在享受成功带来的喜悦。这是自信和骄傲的时刻。', reversed: '权杖六逆位可能意味着骄傲过度或认可缺失。你可能过于自满，或者没有得到期望的认可。' },
            { id: 'Wands-07', nameCN: '权杖七', nameEN: 'Seven of Wands', keywords: ['防御', '坚持', '挑战'], upright: '权杖七代表坚守立场。你需要捍卫自己的观点或成果。保持坚定，不要轻易放弃自己的位置。', reversed: '权杖七逆位暗示放弃立场或感到压力过大。你可能不堪重负，或者选择妥协。' },
            { id: 'Wands-08', nameCN: '权杖八', nameEN: 'Eight of Wands', keywords: ['速度', '行动', '进展'], upright: '权杖八象征快速进展。事情正在迅速向前推进，行动带来成果。抓住这股动能，顺势而为。', reversed: '权杖八逆位可能意味着进展延迟或需要调整节奏。你可能感到事情进展缓慢，或者需要放慢脚步。' },
            { id: 'Wands-09', nameCN: '权杖九', nameEN: 'Nine of Wands', keywords: ['坚持', '防御', '韧性'], upright: '权杖九代表坚韧不拔。你已经经历了许多挑战，但仍保持着勇气。继续坚持，胜利就在眼前。', reversed: '权杖九逆位暗示疲惫或放弃防御。你可能感到筋疲力尽，或者难以继续坚持。需要适当的休息。' },
            { id: 'Wands-10', nameCN: '权杖十', nameEN: 'Ten of Wands', keywords: ['负担', '责任', '压力'], upright: '权杖十象征重担与责任。你可能承担了过多的责任，感到压力沉重。审视是否需要分担负担。', reversed: '权杖十逆位可能意味着释放负担或delegate责任。你正在或需要卸下部分重担，找到平衡。' },
            { id: 'Wands-Page', nameCN: '权杖侍从', nameEN: 'Page of Wands', keywords: ['探索', '热情', '学习'], upright: '权杖侍从代表热情的学习者。新的探索正在进行，充满好奇心和热情。保持开放的态度，发现新的可能性。', reversed: '权杖侍从逆位暗示热情受阻或方向不明。你可能失去动力，或者在探索中感到困惑。' },
            { id: 'Wands-Knight', nameCN: '权杖骑士', nameEN: 'Knight of Wands', keywords: ['行动', '冒险', '冲动'], upright: '权杖骑士象征行动与冒险。充满活力的行动者，追求目标时勇往直前。但需要注意控制冲动。', reversed: '权杖骑士逆位可能意味着鲁莽或行动受阻。你可能过于冲动，或者在追求目标时遇到障碍。' },
            { id: 'Wands-Queen', nameCN: '权杖皇后', nameEN: 'Queen of Wands', keywords: ['自信', '热情', '创造'], upright: '权杖皇后代表自信与创造力。充满热情和魅力的领导者，能够激励他人。发挥你的创造力，展现你的光芒。', reversed: '权杖皇后逆位暗示自信不足或热情消退。你可能感到自我怀疑，或者失去了往日的热情。' },
            { id: 'Wands-King', nameCN: '权杖国王', nameEN: 'King of Wands', keywords: ['领导', '愿景', '魄力'], upright: '权杖国王象征有远见的领导者。具有魄力和魅力的领袖，能够带领团队实现目标。发挥领导才能，实现愿景。', reversed: '权杖国王逆位可能意味着权力滥用或缺乏方向。你可能过于专制，或者失去了明确的目标。' }
        ],

        // 圣杯牌组 (Cups) - 水元素，代表情感、关系、直觉
        cups: [
            { id: 'Cups-01', nameCN: '圣杯一', nameEN: 'Ace of Cups', keywords: ['新感情', '爱', '情感满溢'], upright: '圣杯一代表新的情感流动。爱情的开始或情感上的满足，内心充满爱与喜悦。敞开心扉，接受爱的馈赠。', reversed: '圣杯一逆位暗示情感阻塞或压抑感情。你可能封闭心门，或者在情感上感到空虚。' },
            { id: 'Cups-02', nameCN: '圣杯二', nameEN: 'Two of Cups', keywords: ['合作', '关系', '和谐'], upright: '圣杯二象征和谐的关系。伙伴关系中的平衡与理解，情感上的连接与共鸣。珍惜这份美好的联结。', reversed: '圣杯二逆位可能意味着关系不和或失去平衡。你可能面临关系中的冲突，或者感到情感连接断裂。' },
            { id: 'Cups-03', nameCN: '圣杯三', nameEN: 'Three of Cups', keywords: ['庆祝', '友谊', '社群'], upright: '圣杯三代表庆祝与友谊。与朋友分享喜悦，社交活动带来快乐。享受与他人相聚的美好时光。', reversed: '圣杯三逆位暗示社交问题或过度放纵。你可能感到孤独，或者需要在社交中找到平衡。' },
            { id: 'Cups-04', nameCN: '圣杯四', nameEN: 'Four of Cups', keywords: ['冷漠', '不满', '反思'], upright: '圣杯四象征不满与冷漠。你可能对现状感到厌倦，忽视了新的机会。需要重新审视自己的态度。', reversed: '圣杯四逆位可能意味着新的觉悟或走出冷漠。你正在找回兴趣，或者注意到被忽视的机会。' },
            { id: 'Cups-05', nameCN: '圣杯五', nameEN: 'Five of Cups', keywords: ['失落', '悲伤', '遗憾'], upright: '圣杯五代表失落与悲伤。你可能正在经历情感上的损失，但注意不要只看到失去的部分，还有希望存在。', reversed: '圣杯五逆位暗示走出悲伤或接受现实。你正在从失落中恢复，或者开始看到还拥有的部分。' },
            { id: 'Cups-06', nameCN: '圣杯六', nameEN: 'Six of Cups', keywords: ['怀旧', '童年', '纯真'], upright: '圣杯六象征怀旧与纯真。过去的美好记忆带来温暖，童年的情感重新浮现。珍惜纯真的时刻。', reversed: '圣杯六逆位可能意味着放下过去或无法前进。你可能过于沉溺回忆，或者需要走出过去。' },
            { id: 'Cups-07', nameCN: '圣杯七', nameEN: 'Seven of Cups', keywords: ['幻象', '选择', '迷惑'], upright: '圣杯七代表众多选择与幻象。许多可能性摆在面前，但需要辨别真实的机遇与虚幻的诱惑。', reversed: '圣杯七逆位暗示明确选择或打破幻象。你正在做出清晰的决定，或者看清了真实与虚假。' },
            { id: 'Cups-08', nameCN: '圣杯八', nameEN: 'Eight of Cups', keywords: ['离开', '寻找', '放下'], upright: '圣杯八象征离开与寻找。为了寻找更深层的意义，你可能需要放下现有的舒适。勇敢踏上新的旅程。', reversed: '圣杯八逆位可能意味着恐惧离开或继续停滞。你可能害怕改变，或者难以放下现有的一切。' },
            { id: 'Cups-09', nameCN: '圣杯九', nameEN: 'Nine of Cups', keywords: ['满足', '愿望', '享乐'], upright: '圣杯九代表满足与愿望实现。你的心愿正在达成，享受情感上的富足与满足。这是庆祝的时刻。', reversed: '圣杯九逆位暗示不满或愿望延迟。你可能感到愿望未达成，或者在满足中感到空虚。' },
            { id: 'Cups-10', nameCN: '圣杯十', nameEN: 'Ten of Cups', keywords: ['家庭', '幸福', '圆满'], upright: '圣杯十象征家庭幸福与圆满。情感上的完全满足，家庭关系和谐美满。珍惜这份圆满的幸福。', reversed: '圣杯十逆位可能意味着家庭问题或幸福受阻。你可能面临家庭关系的挑战，或者在情感上感到缺失。' },
            { id: 'Cups-Page', nameCN: '圣杯侍从', nameEN: 'Page of Cups', keywords: ['敏感', '创意', '直觉'], upright: '圣杯侍从代表敏感的学习者。情感上的新开始，创意灵感浮现。保持开放，让直觉引导你。', reversed: '圣杯侍从逆位暗示情感不成熟或创意受阻。你可能难以表达情感，或者在创意上遇到障碍。' },
            { id: 'Cups-Knight', nameCN: '圣杯骑士', nameEN: 'Knight of Cups', keywords: ['浪漫', '追求', '理想'], upright: '圣杯骑士象征浪漫的追求者。带着理想和爱情前进，追求内心的愿景。保持真诚，追随心中的呼唤。', reversed: '圣杯骑士逆位可能意味着情感困惑或理想幻灭。你可能迷失方向，或者感到理想难以实现。' },
            { id: 'Cups-Queen', nameCN: '圣杯皇后', nameEN: 'Queen of Cups', keywords: ['直觉', '同情', '滋养'], upright: '圣杯皇后代表直觉与同情心。情感丰富，能够理解和滋养他人。发挥你的直觉力量，给予关怀。', reversed: '圣杯皇后逆位暗示情感过度或依赖。你可能过于敏感，或者在情感上失去了平衡。' },
            { id: 'Cups-King', nameCN: '圣杯国王', nameEN: 'King of Cups', keywords: ['情感掌控', '平衡', '外交'], upright: '圣杯国王象征情感掌控与平衡。能够平衡情感与理智，在情感领域中展现领导力。', reversed: '圣杯国王逆位可能意味着情感失控或压抑。你可能无法处理情感波动，或者在表达上出现问题。' }
        ],

        // 宝剑牌组 (Swords) - 风元素，代表思想、沟通、冲突
        swords: [
            { id: 'Swords-01', nameCN: '宝剑一', nameEN: 'Ace of Swords', keywords: ['突破', '清晰', '真理'], upright: '宝剑一代表思想的突破与清晰。新的认知带来真相的揭示，思维上的突破将推动你前进。', reversed: '宝剑一逆位暗示思维混乱或真相遮蔽。你可能感到困惑，或者难以看清事物的本质。' },
            { id: 'Swords-02', nameCN: '宝剑二', nameEN: 'Two of Swords', keywords: ['僵持', '选择', '平衡'], upright: '宝剑二象征僵持与抉择。面临重要的决定但暂时停滞，需要打破僵局做出选择。', reversed: '宝剑二逆位可能意味着打破僵局或被迫选择。你正在或即将做出决定，打破停滞的状态。' },
            { id: 'Swords-03', nameCN: '宝剑三', nameEN: 'Three of Swords', keywords: ['心痛', '分离', '悲伤'], upright: '宝剑三代表心痛与悲伤。情感上的痛苦或分离带来伤害，但这是疗愈过程的开始。', reversed: '宝剑三逆位暗示走出伤痛或释放痛苦。你正在从悲伤中恢复，或者学会释放过去的伤痛。' },
            { id: 'Swords-04', nameCN: '宝剑四', nameEN: 'Four of Swords', keywords: ['休息', '沉思', '恢复'], upright: '宝剑四象征休息与沉思。需要暂时停下，休息和反思将帮助你恢复力量。', reversed: '宝剑四逆位可能意味着恢复活力或结束休息。你正在准备重新行动，或者休息期即将结束。' },
            { id: 'Swords-05', nameCN: '宝剑五', nameEN: 'Five of Swords', keywords: ['冲突', '失败', '背叛'], upright: '宝剑五代表冲突与失败。可能经历争执或失败，但需要审视胜利是否值得。', reversed: '宝剑五逆位暗示和解或走出冲突。你正在解决争端，或者从失败中学习。' },
            { id: 'Swords-06', nameCN: '宝剑六', nameEN: 'Six of Swords', keywords: ['过渡', '移动', '离开'], upright: '宝剑六象征过渡与移动。从困难中离开，向更好的方向移动。虽然旅程艰难，但终点更好。', reversed: '宝剑六逆位可能意味着被困或逃避。你可能无法离开困难处境，或者在逃避问题。' },
            { id: 'Swords-07', nameCN: '宝剑七', nameEN: 'Seven of Swords', keywords: ['策略', '欺骗', '隐秘'], upright: '宝剑七代表策略与隐秘行动。可能需要用智慧而非直接对抗来解决问题。', reversed: '宝剑七逆位暗示真相揭示或放弃欺骗。隐藏的事情即将暴露，或者你需要诚实面对。' },
            { id: 'Swords-08', nameCN: '宝剑八', nameEN: 'Eight of Swords', keywords: ['束缚', '受限', '无助'], upright: '宝剑八象征束缚与无助。感到被困或受限，但很多束缚来自于自己的想法。', reversed: '宝剑八逆位可能意味着解放或打破束缚。你正在摆脱限制，或者找到了出路。' },
            { id: 'Swords-09', nameCN: '宝剑九', nameEN: 'Nine of Swords', keywords: ['焦虑', '噩梦', '恐惧'], upright: '宝剑九代表焦虑与恐惧。内心的担忧让你难以安宁，但很多恐惧是自己制造的。', reversed: '宝剑九逆位暗示走出焦虑或面对恐惧。你正在克服内心的恐惧，或者焦虑开始缓解。' },
            { id: 'Swords-10', nameCN: '宝剑十', nameEN: 'Ten of Swords', keywords: ['结束', '背叛', '痛极'], upright: '宝剑十象征痛苦的结束。某个困境即将结束，虽然过程痛苦，但新篇章即将开始。', reversed: '宝剑十逆位可能意味着恢复或避免最坏情况。你正在从低谷中恢复，或者事情没有想象中那么糟糕。' },
            { id: 'Swords-Page', nameCN: '宝剑侍从', nameEN: 'Page of Swords', keywords: ['好奇', '观察', '思维'], upright: '宝剑侍从代表好奇的观察者。思维敏捷，对新知识充满好奇。保持警觉，发现真相。', reversed: '宝剑侍从逆位暗示思维混乱或好奇心受阻。你可能难以集中注意力，或者在探索中遇到障碍。' },
            { id: 'Swords-Knight', nameCN: '宝剑骑士', nameEN: 'Knight of Swords', keywords: ['行动', '直率', '冲动'], upright: '宝剑骑士象征快速的行动者。思维敏锐，行动迅速。但需要注意不要过于冲动。', reversed: '宝剑骑士逆位可能意味着言语冲突或行动受阻。你可能过于尖锐，或者在表达上遇到问题。' },
            { id: 'Swords-Queen', nameCN: '宝剑皇后', nameEN: 'Queen of Swords', keywords: ['独立', '清晰', '理性'], upright: '宝剑皇后代表独立与理性。清晰的思维和独立的判断力，能够做出明智的决定。', reversed: '宝剑皇后逆位暗示过于冷酷或判断错误。你可能过于理性而忽视情感，或者在判断上出现偏差。' },
            { id: 'Swords-King', nameCN: '宝剑国王', nameEN: 'King of Swords', keywords: ['权威', '公正', '智慧'], upright: '宝剑国王象征智慧与权威。理智的领导者，能够做出公正的决定。发挥你的判断力。', reversed: '宝剑国王逆位可能意味着滥用权力或判断失误。你可能过于专制，或者在决策上出现问题。' }
        ],

        // 星币牌组 (Pentacles) - 土元素，代表物质、财富、实际
        pentacles: [
            { id: 'Pentacles-01', nameCN: '星币一', nameEN: 'Ace of Pentacles', keywords: ['新财富', '机会', '实际'], upright: '星币一代表新的物质机会。财务上的新机遇或实际项目即将展开。抓住机会，务实前行。', reversed: '星币一逆位暗示机会错失或财务问题。你可能错过了某个机会，或者在物质上遇到障碍。' },
            { id: 'Pentacles-02', nameCN: '星币二', nameEN: 'Two of Pentacles', keywords: ['平衡', '灵活', '调整'], upright: '星币二象征平衡与灵活。在多个事务间保持平衡，灵活调整以应对变化。', reversed: '星币二逆位可能意味着失衡或过度分散。你可能难以管理多重事务，或者需要简化生活。' },
            { id: 'Pentacles-03', nameCN: '星币三', nameEN: 'Three of Pentacles', keywords: ['合作', '技能', '进展'], upright: '星币三代表合作与技能发展。团队合作带来进展，技能提升带来认可。', reversed: '星币三逆位暗示缺乏合作或技能问题。你可能难以与他人协作，或者在技能上需要更多学习。' },
            { id: 'Pentacles-04', nameCN: '星币四', nameEN: 'Four of Pentacles', keywords: ['保守', '控制', '稳定'], upright: '星币四象征保守与稳定。对资源的保护和控制带来安全感，但可能过于固守。', reversed: '星币四逆位可能意味着释放或过度挥霍。你可能过于固执，或者在财务上失去控制。' },
            { id: 'Pentacles-05', nameCN: '星币五', nameEN: 'Five of Pentacles', keywords: ['困难', '贫困', '孤立'], upright: '星币五代表物质困难与孤立。可能面临财务困境或感到孤独无助。', reversed: '星币五逆位暗示走出困境或获得帮助。你正在从困难中恢复，或者有人伸出援手。' },
            { id: 'Pentacles-06', nameCN: '星币六', nameEN: 'Six of Pentacles', keywords: ['分享', '慷慨', '平衡'], upright: '星币六象征分享与慷慨。在给予和接受间找到平衡，慷慨带来和谐。', reversed: '星币六逆位可能意味着吝啬或不公平。你可能不愿分享，或者在交换中感到失衡。' },
            { id: 'Pentacles-07', nameCN: '星币七', nameEN: 'Seven of Pentacles', keywords: ['耐心', '等待', '评估'], upright: '星币七代表耐心与等待。努力的成果需要时间显现，耐心等待收获。', reversed: '星币七逆位暗示不耐烦或放弃努力。你可能急于求成，或者考虑放弃投入。' },
            { id: 'Pentacles-08', nameCN: '星币八', nameEN: 'Eight of Pentacles', keywords: ['专注', '学习', '技能'], upright: '星币八象征专注与学习。专注于技能提升，持续的努力带来进步。', reversed: '星币八逆位可能意味着缺乏专注或学习受阻。你可能难以集中精力，或者在技能上停滞。' },
            { id: 'Pentacles-09', nameCN: '星币九', nameEN: 'Nine of Pentacles', keywords: ['独立', '富足', '成果'], upright: '星币九代表独立与富足。努力的成果显现，享受物质上的满足与独立。', reversed: '星币九逆位暗示依赖或成果延迟。你可能过于依赖他人，或者在收获上遇到延迟。' },
            { id: 'Pentacles-10', nameCN: '星币十', nameEN: 'Ten of Pentacles', keywords: ['传承', '富足', '家族'], upright: '星币十象征传承与家族富足。家族的财富与传承，物质上的圆满。', reversed: '星币十逆位可能意味着家族问题或财富流失。你可能面临家族关系的挑战，或者在财务上出现问题。' },
            { id: 'Pentacles-Page', nameCN: '星币侍从', nameEN: 'Page of Pentacles', keywords: ['学习', '机会', '务实'], upright: '星币侍从代表务实的学习者。新机会的学习与探索，务实态度带来进步。', reversed: '星币侍从逆位暗示缺乏专注或错过机会。你可能难以集中学习，或者在务实上出现问题。' },
            { id: 'Pentacles-Knight', nameCN: '星币骑士', nameEN: 'Knight of Pentacles', keywords: ['稳定', '勤奋', '耐心'], upright: '星币骑士象征稳定与勤奋。踏实前进，持续努力带来成果。保持耐心。', reversed: '星币骑士逆位可能意味着停滞或过于保守。你可能行动缓慢，或者在务实上过于固执。' },
            { id: 'Pentacles-Queen', nameCN: '星币皇后', nameEN: 'Queen of Pentacles', keywords: ['滋养', '安全', '富足'], upright: '星币皇后代表滋养与安全感。创造舒适的环境，在物质上给予关怀。', reversed: '星币皇后逆位暗示忽视自我或财务问题。你可能过于关注他人而忽视自己，或者在物质上失去平衡。' },
            { id: 'Pentacles-King', nameCN: '星币国王', nameEN: 'King of Pentacles', keywords: ['富足', '成功', '稳定'], upright: '星币国王象征物质成功与稳定。在财务和事业上的成就，稳定的领导者。', reversed: '星币国王逆位可能意味着贪婪或失去稳定。你可能过于执着物质，或者在财务上出现问题。' }
        ]
    }
};

/**
 * 获取所有78张塔罗牌数组
 * @returns {Array} 所有塔罗牌数据
 */
function getAllTarotCards() {
    const allCards = [];

    // 添加大阿卡纳
    TAROT_DATA.major.forEach(card => {
        allCards.push({ ...card, type: 'major' });
    });

    // 添加小阿卡纳各牌组
    Object.keys(TAROT_DATA.minor).forEach(suit => {
        TAROT_DATA.minor[suit].forEach(card => {
            allCards.push({ ...card, type: 'minor', suit: suit });
        });
    });

    return allCards;
}

/**
 * 随机选择指定数量的塔罗牌
 * @param {number} count - 需要选择的牌数
 * @returns {Array} 选中的牌（包含正逆位信息）
 */
function selectRandomCards(count) {
    const allCards = getAllTarotCards();
    const shuffled = [...allCards].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    // 为每张牌添加正逆位信息
    return selected.map(card => ({
        ...card,
        reversed: Math.random() > 0.5 // 50%概率逆位
    }));
}

/**
 * 获取卡牌解读文本
 * @param {Object} card - 卡牌对象
 * @returns {string} 对应的解读文本
 */
function getCardInterpretation(card) {
    // card.isReversed 是布尔值，表示是否逆位
    // card.reversed 是解读文本字符串
    return card.isReversed ? card.reversed : card.upright;
}

/**
 * 获取卡牌背面图片路径（循环使用7张）
 * @param {number} index - 卡牌索引
 * @returns {string} 图片路径
 */
function getCardBackImage(index) {
    /*
    【重要提示】图片路径仅为示例，需用户根据实际文件结构调整
    实际路径应为：/images/back/back1.png ~ /images/back/back7.png
    */
    const backNumber = (index % 7) + 1;
    return `images/back/back${backNumber}.png`;
}

/**
 * 获取卡牌正面图片路径
 * @param {Object} card - 卡牌对象
 * @returns {string} 图片路径
 */
function getCardFrontImage(card) {
    /*
    【重要提示】图片路径仅为示例，需用户根据实际文件结构调整
    实际路径应为：/images/front/[卡牌id].png
    例如：/images/front/00-TheFool.png
    */
    return `images/front/${card.id}.png`;
}