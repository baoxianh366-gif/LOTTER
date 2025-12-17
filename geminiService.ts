import { Participant } from "./types";

// 本地预置数据源
const SURNAMES = "李王张刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜范方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段雷钱汤尹黎易常武乔贺赖龚文";
const NAMES = "伟芳娜敏静强磊军洋勇艳杰娟涛明超秀英浩刚平辉英华慧巧美娜静淑惠珠翠雅芝玉萍红娥玲芬芳燕彩春菊兰凤洁梅琳素云莲真环雪荣爱妹霞香月莺媛艳瑞凡佳嘉琼勤珍贞莉桂娣叶璧璐娅琦晶妍茜秋珊莎锦黛青倩婷姣婉娴瑾颖露瑶怡婵雁蓓纨仪荷丹蓉眉君琴蕊薇菁梦岚苑婕馨瑗琰韵融园艺咏卿聪澜纯毓悦昭冰爽琬茗羽希宁欣飘育滢馥筠柔竹霭凝晓欢霄枫芸菲寒伊亚宜可姬舒影荔枝思丽";
const DEPARTMENTS = ["研发中心", "产品部", "市场部", "销售部", "人力资源部", "财务部", "客户服务部", "运营部", "设计组", "总经办", "法务部", "IT部"];

// 随机获取数组中的一个元素
const getRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// 随机生成中文名
const generateName = (): string => {
  const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
  const nameLen = Math.random() > 0.5 ? 2 : 1;
  let name = "";
  for (let i = 0; i < nameLen; i++) {
    name += NAMES[Math.floor(Math.random() * NAMES.length)];
  }
  return surname + name;
};

// 模拟生成函数 (替换原本的 AI 调用)
export const generateMockParticipants = async (count: number = 20): Promise<Participant[]> => {
  // 模拟异步延迟，让UI有加载感
  await new Promise(resolve => setTimeout(resolve, 600));

  const participants: Participant[] = [];
  
  for (let i = 0; i < count; i++) {
    participants.push({
      id: `mock-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
      name: generateName(),
      department: getRandom(DEPARTMENTS),
      isWinner: false
    });
  }

  return participants;
};