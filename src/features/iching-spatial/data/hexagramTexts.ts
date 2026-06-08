import { gatesForHexagram, TRIGRAM_BY_KEY } from '../bagua'
import type { HexagramRecord } from '../state'

/**
 * Per-hexagram text, keyed by King Wen index (1-64).
 * - judgement (卦辞) and image (象曰/大象) are canonical public-domain 周易 text.
 * - summary (一句总断) and keywords (大意) are short editorial labels describing the
 *   hexagram's meaning (卦义) — descriptive, NOT predictive.
 * Per-line 爻辞 are intentionally omitted; the 关键 tab explains moving lines by
 * position instead (see interpretation.ts).
 */
export type HexagramText = {
  judgement: string
  image: string
  summary: string
  keywords: string[]
}

export const HEXAGRAM_TEXTS: Record<number, HexagramText> = {
  1: { judgement: '元亨利贞。', image: '天行健，君子以自强不息。', summary: '至刚至健，纯阳用事；宜自强不息、主动进取而守正。', keywords: ['刚健', '创始', '进取'] },
  2: { judgement: '元亨，利牝马之贞。君子有攸往，先迷后得主，利。', image: '地势坤，君子以厚德载物。', summary: '至柔至顺，厚德载物；宜随顺守静、含蓄承载、后动得主。', keywords: ['柔顺', '承载', '守静'] },
  3: { judgement: '元亨利贞，勿用有攸往，利建侯。', image: '云雷，屯；君子以经纶。', summary: '万物初生、艰难方始；宜守正待时、经纶建制，不可冒进。', keywords: ['初创', '艰难', '积累'] },
  4: { judgement: '亨。匪我求童蒙，童蒙求我。初筮告，再三渎，渎则不告。利贞。', image: '山下出泉，蒙；君子以果行育德。', summary: '蒙昧待启、童蒙求教；宜启蒙明理、果行育德。', keywords: ['启蒙', '求知', '养正'] },
  5: { judgement: '有孚，光亨，贞吉。利涉大川。', image: '云上于天，需；君子以饮食宴乐。', summary: '云上于天、待时而进；宜守正待机、从容自养。', keywords: ['等待', '蓄养', '时机'] },
  6: { judgement: '有孚窒惕，中吉，终凶。利见大人，不利涉大川。', image: '天与水违行，讼；君子以作事谋始。', summary: '刚健遇险、争讼之象；宜慎始谋远、止讼求和。', keywords: ['争讼', '谨慎', '止争'] },
  7: { judgement: '贞，丈人吉，无咎。', image: '地中有水，师；君子以容民畜众。', summary: '兵众之象、师出以律；宜任贤为将、以正容众。', keywords: ['统众', '纪律', '任贤'] },
  8: { judgement: '吉。原筮元永贞，无咎。不宁方来，后夫凶。', image: '地上有水，比；先王以建万国，亲诸侯。', summary: '亲附辅佐、上下相亲；宜择善而从、诚信相辅。', keywords: ['亲附', '团结', '择善'] },
  9: { judgement: '亨。密云不雨，自我西郊。', image: '风行天上，小畜；君子以懿文德。', summary: '小有畜止、密云未雨；宜以柔畜刚、积蓄文德、待时。', keywords: ['蓄养', '柔制', '待发'] },
  10: { judgement: '履虎尾，不咥人，亨。', image: '上天下泽，履；君子以辩上下，定民志。', summary: '履危践礼、如履虎尾；宜辨上下、谨慎守礼而行。', keywords: ['践行', '守礼', '谨慎'] },
  11: { judgement: '小往大来，吉亨。', image: '天地交，泰；后以财成天地之道，辅相天地之宜，以左右民。', summary: '天地交泰、上下相通；宜辅相天地、保泰持盈。', keywords: ['通泰', '交融', '亨通'] },
  12: { judgement: '否之匪人，不利君子贞，大往小来。', image: '天地不交，否；君子以俭德辟难，不可荣以禄。', summary: '天地不交、闭塞不通；宜俭德避难、守正待变。', keywords: ['闭塞', '守静', '待变'] },
  13: { judgement: '同人于野，亨。利涉大川，利君子贞。', image: '天与火，同人；君子以类族辨物。', summary: '上下同心、和同于人；宜辨类明理、公正待众。', keywords: ['同心', '和同', '协作'] },
  14: { judgement: '元亨。', image: '火在天上，大有；君子以遏恶扬善，顺天休命。', summary: '光明在上、所有者大；盛极宜谦、顺天休命、遏恶扬善。', keywords: ['盛大', '光明', '所有'] },
  15: { judgement: '亨，君子有终。', image: '地中有山，谦；君子以裒多益寡，称物平施。', summary: '高而能下、谦尊而光；宜裒多益寡、称物平施。', keywords: ['谦逊', '守中', '平施'] },
  16: { judgement: '利建侯行师。', image: '雷出地奋，豫；先王以作乐崇德，殷荐之上帝，以配祖考。', summary: '顺动而和、悦豫之象；宜顺势而动、作乐崇德，戒逸乐。', keywords: ['和乐', '顺动', '振奋'] },
  17: { judgement: '元亨利贞，无咎。', image: '泽中有雷，随；君子以向晦入宴息。', summary: '随时而动、上下相随；宜择善随顺、晦时安息。', keywords: ['随顺', '应时', '择从'] },
  18: { judgement: '元亨，利涉大川。先甲三日，后甲三日。', image: '山下有风，蛊；君子以振民育德。', summary: '积弊当治、整饬振作；宜除旧布新、振民育德。', keywords: ['整饬', '革弊', '振作'] },
  19: { judgement: '元亨利贞。至于八月有凶。', image: '泽上有地，临；君子以教思无穷，容保民无疆。', summary: '阳长临下、以上临下；宜教思无穷、容保民众。', keywords: ['临进', '督导', '包容'] },
  20: { judgement: '盥而不荐，有孚颙若。', image: '风行地上，观；先王以省方观民设教。', summary: '观仰示范、风行地上；宜省方观民、设教化人。', keywords: ['观察', '省察', '示范'] },
  21: { judgement: '亨。利用狱。', image: '雷电，噬嗑；先王以明罚敕法。', summary: '颐中有物、啮合去梗；宜明罚敕法、果断除害。', keywords: ['决断', '去梗', '明法'] },
  22: { judgement: '亨。小利有攸往。', image: '山下有火，贲；君子以明庶政，无敢折狱。', summary: '文饰彣明、贲饰之象；宜明庶政、文质相济。', keywords: ['文饰', '修饰', '文明'] },
  23: { judgement: '不利有攸往。', image: '山附于地，剥；上以厚下安宅。', summary: '阴盛剥阳、剥落之象；宜厚下安宅、止而待复。', keywords: ['剥落', '守持', '厚下'] },
  24: { judgement: '亨。出入无疾，朋来无咎。反复其道，七日来复，利有攸往。', image: '雷在地中，复；先王以至日闭关，商旅不行，后不省方。', summary: '一阳来复、生机回返；宜顺时养正、休养待长。', keywords: ['复返', '回春', '养生'] },
  25: { judgement: '元亨利贞。其匪正有眚，不利有攸往。', image: '天下雷行，物与无妄；先王以茂对时，育万物。', summary: '动而健、无妄之真；宜守正不妄、顺时育物。', keywords: ['无妄', '守真', '循理'] },
  26: { judgement: '利贞，不家食吉，利涉大川。', image: '天在山中，大畜；君子以多识前言往行，以畜其德。', summary: '刚健笃实、大有畜聚；宜畜德蓄能、博学笃实。', keywords: ['畜德', '积蓄', '笃实'] },
  27: { judgement: '贞吉。观颐，自求口实。', image: '山下有雷，颐；君子以慎言语，节饮食。', summary: '颐养之象、自求口实；宜慎言节食、养正养德。', keywords: ['颐养', '节制', '慎言'] },
  28: { judgement: '栋桡，利有攸往，亨。', image: '泽灭木，大过；君子以独立不惧，遁世无闷。', summary: '大过乎常、栋桡之危；宜独立不惧、刚柔相济以济变。', keywords: ['非常', '担当', '济险'] },
  29: { judgement: '习坎，有孚，维心亨，行有尚。', image: '水洊至，习坎；君子以常德行，习教事。', summary: '重险叠至、水流不盈；宜持心守信、常德习教以出险。', keywords: ['险陷', '守信', '历练'] },
  30: { judgement: '利贞，亨。畜牝牛，吉。', image: '明两作，离；大人以继明照于四方。', summary: '明丽附正、文明之象；宜继明照四方、柔顺守正。', keywords: ['光明', '附丽', '文明'] },
  31: { judgement: '亨，利贞，取女吉。', image: '山上有泽，咸；君子以虚受人。', summary: '二气感应、虚受相感；宜虚心受人、以诚相应。', keywords: ['感应', '交感', '虚受'] },
  32: { judgement: '亨，无咎，利贞，利有攸往。', image: '雷风，恒；君子以立不易方。', summary: '刚柔皆应、恒久之道；宜立不易方、持恒守常。', keywords: ['恒久', '守常', '持守'] },
  33: { judgement: '亨，小利贞。', image: '天下有山，遁；君子以远小人，不恶而严。', summary: '阴长阳退、遁世避时；宜远小人、退避守正而严。', keywords: ['退避', '隐遁', '守正'] },
  34: { judgement: '利贞。', image: '雷在天上，大壮；君子以非礼弗履。', summary: '刚以动、壮盛之象；宜守礼用壮、壮而不妄。', keywords: ['壮盛', '刚动', '守礼'] },
  35: { judgement: '康侯用锡马蕃庶，昼日三接。', image: '明出地上，晋；君子以自昭明德。', summary: '明出地上、晋升之象；宜自昭明德、顺进而上。', keywords: ['晋升', '上进', '昭德'] },
  36: { judgement: '利艰贞。', image: '明入地中，明夷；君子以莅众，用晦而明。', summary: '明入地中、晦暗伤明；宜艰贞守志、用晦而明。', keywords: ['守晦', '韬光', '艰守'] },
  37: { judgement: '利女贞。', image: '风自火出，家人；君子以言有物，而行有恒。', summary: '正家之道、内外有别；宜言有物、行有恒，正家而正。', keywords: ['齐家', '本分', '守正'] },
  38: { judgement: '小事吉。', image: '上火下泽，睽；君子以同而异。', summary: '二女异行、乖睽之象；宜同中存异、求同化异。', keywords: ['乖睽', '求同', '化异'] },
  39: { judgement: '利西南，不利东北，利见大人，贞吉。', image: '山上有水，蹇；君子以反身修德。', summary: '险阻在前、行止维艰；宜反身修德、见险能止。', keywords: ['蹇难', '守正', '修身'] },
  40: { judgement: '利西南，无所往，其来复吉。有攸往，夙吉。', image: '雷雨作，解；君子以赦过宥罪。', summary: '险难既解、舒缓之象；宜赦过宥罪、解纷舒困。', keywords: ['解难', '舒缓', '宽宥'] },
  41: { judgement: '有孚，元吉，无咎，可贞，利有攸往。曷之用，二簋可用享。', image: '山下有泽，损；君子以惩忿窒欲。', summary: '损下益上、惩忿窒欲；宜损己修身、诚信有孚。', keywords: ['减损', '节制', '修身'] },
  42: { judgement: '利有攸往，利涉大川。', image: '风雷，益；君子以见善则迁，有过则改。', summary: '损上益下、见善则迁；宜迁善改过、利往济众。', keywords: ['增益', '进取', '迁善'] },
  43: { judgement: '扬于王庭，孚号有厉。告自邑，不利即戎，利有攸往。', image: '泽上于天，夬；君子以施禄及下，居德则忌。', summary: '刚决柔、决而能和；宜施禄及下、决断戒躁。', keywords: ['决断', '果决', '戒躁'] },
  44: { judgement: '女壮，勿用取女。', image: '天下有风，姤；后以施命诰四方。', summary: '阴遇阳、不期而遇；宜慎防微渐、施命诰四方。', keywords: ['相遇', '防微', '谨守'] },
  45: { judgement: '亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。', image: '泽上于地，萃；君子以除戎器，戒不虞。', summary: '聚集之象、萃聚人众；宜诚聚守正、除戎戒备。', keywords: ['聚集', '凝聚', '戒备'] },
  46: { judgement: '元亨，用见大人，勿恤，南征吉。', image: '地中生木，升；君子以顺德，积小以高大。', summary: '积小高大、柔顺上升；宜顺德积累、循序而升。', keywords: ['上升', '积累', '循序'] },
  47: { judgement: '亨，贞，大人吉，无咎，有言不信。', image: '泽无水，困；君子以致命遂志。', summary: '泽枯水竭、困穷之象；宜致命遂志、守正处困。', keywords: ['困穷', '守志', '坚忍'] },
  48: { judgement: '改邑不改井，无丧无得，往来井井。汔至，亦未繘井，羸其瓶，凶。', image: '木上有水，井；君子以劳民劝相。', summary: '养而不穷、井德常新；宜劳民劝相、修养及人。', keywords: ['养德', '润物', '常新'] },
  49: { judgement: '巳日乃孚，元亨利贞，悔亡。', image: '泽中有火，革；君子以治历明时。', summary: '去故鼎新、变革之象；宜顺时而革、治历明时。', keywords: ['变革', '革新', '顺时'] },
  50: { judgement: '元吉，亨。', image: '木上有火，鼎；君子以正位凝命。', summary: '鼎新养贤、稳重之象；宜正位凝命、养贤致用。', keywords: ['鼎新', '养贤', '稳重'] },
  51: { judgement: '亨。震来虩虩，笑言哑哑。震惊百里，不丧匕鬯。', image: '洊雷，震；君子以恐惧修省。', summary: '震动惊起、奋发之象；宜恐惧修省、临危不乱。', keywords: ['震动', '奋起', '警省'] },
  52: { judgement: '艮其背，不获其身，行其庭，不见其人，无咎。', image: '兼山，艮；君子以思不出其位。', summary: '止于其所、安静之象；宜思不出位、止而守静。', keywords: ['静止', '守位', '内省'] },
  53: { judgement: '女归吉，利贞。', image: '山上有木，渐；君子以居贤德善俗。', summary: '循序渐进、渐进之象；宜居贤善俗、循序而进。', keywords: ['渐进', '循序', '积德'] },
  54: { judgement: '征凶，无攸利。', image: '泽上有雷，归妹；君子以永终知敝。', summary: '动悦相随、归妹之象；宜永终知敝、守正善始终。', keywords: ['相随', '归附', '慎终'] },
  55: { judgement: '亨，王假之，勿忧，宜日中。', image: '雷电皆至，丰；君子以折狱致刑。', summary: '盛大光明、丰大之象；宜明断折狱，盛而忧衰。', keywords: ['丰盛', '盛大', '明断'] },
  56: { judgement: '小亨，旅贞吉。', image: '山上有火，旅；君子以明慎用刑，而不留狱。', summary: '羁旅在外、行旅之象；宜明慎用刑、柔顺自处。', keywords: ['行旅', '客处', '谨慎'] },
  57: { judgement: '小亨，利有攸往，利见大人。', image: '随风，巽；君子以申命行事。', summary: '顺入随和、申命行事；宜柔顺巽入、反复申命。', keywords: ['顺入', '随和', '申命'] },
  58: { judgement: '亨，利贞。', image: '丽泽，兑；君子以朋友讲习。', summary: '和悦相说、讲习之象；宜朋友讲习、以悦化人。', keywords: ['和悦', '交流', '讲习'] },
  59: { judgement: '亨。王假有庙，利涉大川，利贞。', image: '风行水上，涣；先王以享于帝立庙。', summary: '风行水上、涣散之象；宜聚涣立庙、济险散难。', keywords: ['涣散', '疏通', '聚合'] },
  60: { judgement: '亨。苦节不可贞。', image: '泽上有水，节；君子以制数度，议德行。', summary: '节制有度、节止之象；宜制数度、议德行，节而不苦。', keywords: ['节制', '有度', '守分'] },
  61: { judgement: '豚鱼吉，利涉大川，利贞。', image: '泽上有风，中孚；君子以议狱缓死。', summary: '诚信中孚、信及豚鱼；宜议狱缓死、以诚感物。', keywords: ['诚信', '守中', '感通'] },
  62: { judgement: '亨，利贞，可小事，不可大事。飞鸟遗之音，不宜上宜下，大吉。', image: '山上有雷，小过；君子以行过乎恭，丧过乎哀，用过乎俭。', summary: '小有过越、宜下不宜上；宜恭哀俭约、过而知节。', keywords: ['小过', '谨小', '谦抑'] },
  63: { judgement: '亨，小利贞，初吉终乱。', image: '水在火上，既济；君子以思患而预防之。', summary: '事已成、初吉终乱；宜思患预防、守成防变。', keywords: ['既成', '守成', '防患'] },
  64: { judgement: '亨，小狐汔济，濡其尾，无攸利。', image: '火在水上，未济；君子以慎辨物居方。', summary: '事未成、慎辨待济；宜慎辨物居方、谨进待时。', keywords: ['未济', '待成', '谨进'] },
}

function firstToken(meaning: string): string {
  return meaning.split(/[·\s]+/).filter(Boolean)[0] ?? meaning
}

/** Fallback when an index has no authored entry — derive a descriptive summary from the trigrams. */
function deriveFallbackText(record?: HexagramRecord | null): HexagramText {
  if (record) {
    const gates = gatesForHexagram(record.lines_bottom_to_top)
    if (gates) {
      const up = TRIGRAM_BY_KEY[gates.upper]
      const lo = TRIGRAM_BY_KEY[gates.lower]
      if (up && lo) {
        const kw = Array.from(new Set([firstToken(up.meaning), firstToken(lo.meaning)]))
        return {
          judgement: '',
          image: '',
          summary: `${up.element}在上、${lo.element}在下：${up.meaning}，${lo.meaning}。`,
          keywords: kw,
        }
      }
    }
  }
  return { judgement: '', image: '', summary: '', keywords: [] }
}

export function getHexagramText(kingWenIndex: number, record?: HexagramRecord | null): HexagramText {
  return HEXAGRAM_TEXTS[kingWenIndex] ?? deriveFallbackText(record)
}
