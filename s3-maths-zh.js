{
  id:"maths-zh",
  group:"maths",
  groupName:"数学",
  name:"数学",
  lang:"ZH",
  colour:"#2b4a63",
  note:"KSSR Standard 3 · Matematik · 9 units",
  chapters:[
    {
      t:"10 000以内的整数",
      slides:[
        {
          kind:"opener",
          chap:"第一课",
          title:"10 000以内的整数",
          line:"学会读、写、比较和排列一万以内的数。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["读一读万以内的数", "数一数写一写", "数位和数值", "比较和排列数目", "估一估与近似值", "数列和它的规律"]
        },
        {
          kind:"idea",
          title:"读一读万以内的数",
          line:"从千位读起，一位一位往下读。",
          d:{
            type:"steps",
            items:["看千位", "读百位", "读十位", "读个位"]
          }
        },
        {
          kind:"idea",
          title:"数一数，写一写",
          line:"十个一百是一千，十个一千是一万。",
          d:{
            type:"flow",
            items:["10个一百", "1 000", "10个一千", "10 000"]
          }
        },
        {
          kind:"idea",
          title:"认识数位",
          line:"从右边起，依次是个位、十位、百位、千位。",
          d:{
            type:"layers",
            items:["千位", "百位", "十位", "个位"]
          }
        },
        {
          kind:"idea",
          title:"数位和数值",
          line:"同一个数字，站在不同数位，数值就不同。",
          d:{
            type:"compare",
            items:["3 在千位是 3 000", "3 在十位是 30", "3 在个位是 3"]
          }
        },
        {
          kind:"idea",
          title:"分析数位和数值",
          line:"把数目拆开，就看清每个数字的数值。",
          d:{
            type:"parts",
            items:["3 456", "3 000", "400 和 50", "6"]
          }
        },
        {
          kind:"idea",
          title:"比较数目",
          line:"先比千位，千位相同再比百位。",
          d:{
            type:"steps",
            items:["比千位", "比百位", "比十位", "比个位"]
          }
        },
        {
          kind:"idea",
          title:"排列数目",
          line:"按大小顺序，从小到大排一排。",
          d:{
            type:"timeline",
            items:["1 208", "2 080", "2 800", "8 002"]
          }
        },
        {
          kind:"idea",
          title:"动手做：数字卡",
          line:"用数字卡排出最大的数和最小的数。",
          d:{
            type:"flow",
            items:["选数字卡", "排最大数", "排最小数", "说理由"]
          }
        },
        {
          kind:"idea",
          title:"估一估",
          line:"先估计，再数一数，看看差多少。",
          d:{
            type:"steps",
            items:["看一看", "估一估", "数一数", "比一比"]
          }
        },
        {
          kind:"idea",
          title:"近似值",
          line:"找出最接近的整百数。",
          d:{
            type:"compare",
            items:["3 780 接近 3 800", "3 120 接近 3 100", "取最接近的整百"]
          }
        },
        {
          kind:"idea",
          title:"数列",
          line:"按顺序排好的一串数叫数列。",
          d:{
            type:"flow",
            items:["1 000", "2 000", "3 000", "4 000"]
          }
        },
        {
          kind:"idea",
          title:"数列的规律",
          line:"看相邻两个数相差多少。",
          d:{
            type:"steps",
            items:["看相邻两数", "算相差多少", "写出下一个数", "检查规律"]
          }
        },
        {
          kind:"idea",
          title:"解答问题",
          line:"用四个步骤解决数学问题。",
          d:{
            type:"steps",
            items:["理解问题", "拟定策略", "进行计算", "检查答案"]
          }
        },
        {
          kind:"idea",
          title:"生活中的大数",
          line:"用万以内的数说身边的事。",
          d:{
            type:"parts",
            items:["班上人数", "物品价钱", "路程", "书本页数"]
          }
        },
        {
          kind:"idea",
          title:"检查答案",
          line:"用估算看看答案合不合理。",
          d:{
            type:"flow",
            items:["算出答案", "估一估", "比一比", "写答案"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["数位", "数字在一个数里的位置"],
            ["数值", "数字在数位上代表的大小"],
            ["近似值", "最接近的整数"],
            ["数列", "按规律排列的一串数"],
            ["估一估", "先大约算出数量"],
            ["万", "十个一千"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"写出 4 705 每个数字的数值。",
            steps:["千位的 4 是 4 000", "百位的 7 是 700", "十位的 0 是 0", "个位的 5 是 5"],
            a:"4 000 + 700 + 0 + 5 = 4 705"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"3 个一千、5 个一百和 2 个一组成的数是多少？",
              a:"3 502"
            },
            {
              q:"6 840 里，8 的数值是多少？",
              a:"800"
            },
            {
              q:"把 2 050、2 500、2 005 从小到大排列。",
              a:"2 005、2 050、2 500"
            }
          ]
        }
      ]
    },
    {
      t:"基本运算",
      slides:[
        {
          kind:"opener",
          chap:"第二课",
          title:"基本运算",
          line:"学会万以内的加、减、乘、除，并用来解决问题。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["加法", "减法", "加减混合运算", "乘法和除法", "基本运算中的未知数", "解决问题"]
        },
        {
          kind:"idea",
          title:"两个数目的加法",
          line:"相同数位对齐，从个位加起。",
          d:{
            type:"steps",
            items:["对齐数位", "从个位加", "满十进一", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"三个数目的加法",
          line:"先把前两个数相加，再加第三个数。",
          d:{
            type:"flow",
            items:["第一加第二", "得到和", "再加第三个数", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"加法应用题",
          line:"求一共多少，用加法。",
          d:{
            type:"parts",
            items:["一共", "增加", "合起来", "总共"]
          }
        },
        {
          kind:"idea",
          title:"两个数目的减法",
          line:"不够减时，向高位借一。",
          d:{
            type:"steps",
            items:["对齐数位", "从个位减", "不够就借一", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"三个数目的减法",
          line:"连续减两次，一步一步算。",
          d:{
            type:"flow",
            items:["先减第二个", "得到差", "再减第三个", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"减法应用题",
          line:"求剩下多少，用减法。",
          d:{
            type:"parts",
            items:["剩下", "少了", "相差", "用去"]
          }
        },
        {
          kind:"idea",
          title:"加减混合运算",
          line:"从左到右，一步一步算。",
          d:{
            type:"steps",
            items:["先算前面", "再算后面", "从左到右", "检查答案"]
          }
        },
        {
          kind:"idea",
          title:"四位数以内的乘法",
          line:"四位数乘一位数，从个位乘起。",
          d:{
            type:"steps",
            items:["对齐数位", "从个位乘", "满十进位", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"乘法应用题",
          line:"求几个相同数的和，用乘法。",
          d:{
            type:"parts",
            items:["每组几个", "有几组", "一共多少", "用乘法"]
          }
        },
        {
          kind:"idea",
          title:"四位数以内的除法",
          line:"从最高位开始除，余数要比除数小。",
          d:{
            type:"steps",
            items:["从最高位除", "写下商", "把余数落下", "余数小于除数"]
          }
        },
        {
          kind:"idea",
          title:"除法应用题",
          line:"求平均分，用除法。",
          d:{
            type:"parts",
            items:["平均分", "每份多少", "分成几份", "用除法"]
          }
        },
        {
          kind:"idea",
          title:"基本运算中的未知数",
          line:"用相反的运算找出缺掉的数。",
          d:{
            type:"compare",
            items:["□ + 25 = 80", "□ = 80 − 25", "□ = 55"]
          }
        },
        {
          kind:"idea",
          title:"编故事",
          line:"把算式变成生活中的故事。",
          d:{
            type:"flow",
            items:["看算式", "想情境", "编故事", "说给同学听"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"先想清楚要求什么，再选运算。",
          d:{
            type:"steps",
            items:["读题目", "找已知", "选运算", "检查答案"]
          }
        },
        {
          kind:"idea",
          title:"验算",
          line:"用加法检查减法，用乘法检查除法。",
          d:{
            type:"compare",
            items:["减法用加法检查", "除法用乘法检查", "答案要相同"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["和", "加法算出来的结果"],
            ["差", "减法算出来的结果"],
            ["积", "乘法算出来的结果"],
            ["商", "除法算出来的结果"],
            ["进位", "满十向前一位进一"],
            ["借位", "不够减时向高位借一"],
            ["余数", "除法剩下不够分的数"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"计算 3 248 + 1 576。",
            steps:["个位：8 + 6 = 14，写 4 进 1", "十位：4 + 7 + 1 = 12，写 2 进 1", "百位：2 + 5 + 1 = 8", "千位：3 + 1 = 4"],
            a:"4 824"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"2 406 + 1 389 = ?",
              a:"3 795"
            },
            {
              q:"5 000 − 2 736 = ?",
              a:"2 264"
            },
            {
              q:"1 234 × 4 = ?",
              a:"4 936"
            },
            {
              q:"8 064 ÷ 8 = ?",
              a:"1 008"
            }
          ]
        }
      ]
    },
    {
      t:"分数、小数与百分比",
      slides:[
        {
          kind:"opener",
          chap:"第三课",
          title:"分数、小数与百分比",
          line:"认识分数、小数和百分比，并会互相换算。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["一组的一部分", "等值分数和最简分数", "分数的加减", "假分数和带分数", "小数和它的运算", "百分比"]
        },
        {
          kind:"idea",
          title:"一组的一部分",
          line:"把一组东西平均分成几份，取其中几份。",
          d:{
            type:"parts",
            items:["全部", "平均分", "取几份", "写成分数"]
          }
        },
        {
          kind:"idea",
          title:"分数是什么",
          line:"分数表示整体的一部分。",
          d:{
            type:"layers",
            items:["分子", "分数线", "分母"]
          }
        },
        {
          kind:"idea",
          title:"等值分数",
          line:"分子分母同乘或同除，分数大小不变。",
          d:{
            type:"compare",
            items:["1/2", "2/4", "4/8"]
          }
        },
        {
          kind:"idea",
          title:"最简分数",
          line:"分子分母不能再同时除以同一个数。",
          d:{
            type:"steps",
            items:["找公因数", "分子分母同除", "看还能不能除", "写成最简"]
          }
        },
        {
          kind:"idea",
          title:"分数的加法",
          line:"分母相同时，分子相加。",
          d:{
            type:"formula",
            items:["1/5 + 2/5", "分子相加", "= 3/5"]
          }
        },
        {
          kind:"idea",
          title:"分数的减法",
          line:"分母相同时，分子相减。",
          d:{
            type:"formula",
            items:["3/5 − 1/5", "分子相减", "= 2/5"]
          }
        },
        {
          kind:"idea",
          title:"假分数",
          line:"分子比分母大的分数。",
          d:{
            type:"compare",
            items:["真分数：分子小", "假分数：分子大或相等"]
          }
        },
        {
          kind:"idea",
          title:"带分数",
          line:"整数加真分数，写成带分数。",
          d:{
            type:"parts",
            items:["整数", "真分数", "带分数"]
          }
        },
        {
          kind:"idea",
          title:"认识小数",
          line:"小数点左边是整数，右边是小数部分。",
          d:{
            type:"layers",
            items:["整数部分", "小数点", "小数部分"]
          }
        },
        {
          kind:"idea",
          title:"比较小数",
          line:"先比整数部分，再比十分位。",
          d:{
            type:"steps",
            items:["比整数部分", "比十分位", "比百分位", "写出答案"]
          }
        },
        {
          kind:"idea",
          title:"小数的加法",
          line:"小数点对齐，按位相加。",
          d:{
            type:"steps",
            items:["小数点对齐", "从末位加", "满十进一", "点上小数点"]
          }
        },
        {
          kind:"idea",
          title:"小数的减法",
          line:"小数点对齐，按位相减。",
          d:{
            type:"steps",
            items:["小数点对齐", "从末位减", "不够就借", "点上小数点"]
          }
        },
        {
          kind:"idea",
          title:"百分比",
          line:"一百份里占几份，写作 %。",
          d:{
            type:"layers",
            items:["百分号", "百分数", "一百份中的几份"]
          }
        },
        {
          kind:"idea",
          title:"百分数、小数和百分比",
          line:"同一个数，三种写法。",
          d:{
            type:"compare",
            items:["0.25", "25%", "四分之一"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"分数、小数、百分比都能解决生活问题。",
          d:{
            type:"flow",
            items:["读题目", "找出整体", "选写法", "算出答案"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["分子", "分数线上面的数"],
            ["分母", "分数线下面的数"],
            ["假分数", "分子不小于分母的分数"],
            ["带分数", "整数和真分数合成的数"],
            ["小数点", "分开整数和小数部分的点"],
            ["百分比", "用一百做分母的分数"],
            ["最简分数", "不能再约分的分数"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"把 3/4 写成小数和百分比。",
            steps:["3 ÷ 4 = 0.75", "0.75 = 75%", "所以 3/4 = 0.75 = 75%"],
            a:"0.75 和 75%"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"1/2 等于几分之八？",
              a:"八分之四"
            },
            {
              q:"0.6 + 0.35 = ?",
              a:"0.95"
            },
            {
              q:"25% 写成小数是多少？",
              a:"0.25"
            },
            {
              q:"把 8/4 写成整数。",
              a:"2"
            }
          ]
        }
      ]
    },
    {
      t:"钱币",
      slides:[
        {
          kind:"opener",
          chap:"第四课",
          title:"钱币",
          line:"学会用令吉和仙算钱、找钱和管钱。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["币值的加法和减法", "币值的乘法和除法", "各国的钱币", "钱财的管理", "储蓄和消费", "解决问题"]
        },
        {
          kind:"idea",
          title:"币值的加法",
          line:"相同单位相加，仙满一百换令吉。",
          d:{
            type:"steps",
            items:["对齐小数点", "从仙加起", "满一百换令吉", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"币值的减法",
          line:"仙不够减，向令吉借一。",
          d:{
            type:"steps",
            items:["对齐小数点", "从仙减起", "不够就借", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"币值的加减混合运算",
          line:"先算总价，再算找回的钱。",
          d:{
            type:"steps",
            items:["算总价", "看付了多少", "算找钱", "检查"]
          }
        },
        {
          kind:"idea",
          title:"币值的乘法",
          line:"同样的物品买几份，用乘法。",
          d:{
            type:"flow",
            items:["看单价", "看数量", "相乘", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"币值的除法",
          line:"把钱平均分，用除法。",
          d:{
            type:"flow",
            items:["看总数", "看分成几份", "相除", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"生活与数学：买东西",
          line:"先算总价，再看钱够不够。",
          d:{
            type:"compare",
            items:["总价 RM 12", "手上有 RM 15", "钱够买"]
          }
        },
        {
          kind:"idea",
          title:"各国的钱币",
          line:"不同国家有不同的钱币。",
          d:{
            type:"parts",
            items:["令吉", "铢", "元", "卢比"]
          }
        },
        {
          kind:"idea",
          title:"东盟国家的钱币",
          line:"认识邻国的钱币和单位。",
          d:{
            type:"parts",
            items:["马来西亚：令吉", "泰国：铢", "新加坡：元", "印尼：卢比"]
          }
        },
        {
          kind:"idea",
          title:"面额相同不等值",
          line:"面额一样，价值不一定一样。",
          d:{
            type:"compare",
            items:["20 令吉", "20 铢", "价值不同"]
          }
        },
        {
          kind:"idea",
          title:"钱财的管理",
          line:"零用钱分成储蓄、消费和捐献。",
          d:{
            type:"parts",
            items:["储蓄", "消费", "捐献", "记录"]
          }
        },
        {
          kind:"idea",
          title:"储蓄目标",
          line:"定下目标，一点一点存。",
          d:{
            type:"timeline",
            items:["定目标", "每天存一点", "存够了", "买下来"]
          }
        },
        {
          kind:"idea",
          title:"需求和要求",
          line:"需要的先买，想要的慢慢来。",
          d:{
            type:"compare",
            items:["需求：一定要", "要求：有也好"]
          }
        },
        {
          kind:"idea",
          title:"把钱存进银行",
          line:"把钱存进银行会得到利息。",
          d:{
            type:"flow",
            items:["把钱存进银行", "银行保管", "得到利息", "钱变多"]
          }
        },
        {
          kind:"idea",
          title:"编故事",
          line:"用钱币算式编买东西的故事。",
          d:{
            type:"flow",
            items:["想情境", "定价钱", "写算式", "说故事"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"读题目，找价钱和数量。",
          d:{
            type:"steps",
            items:["读题目", "找单价", "找数量", "选运算"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["令吉", "马来西亚的纸币单位"],
            ["仙", "马来西亚的硬币单位"],
            ["铢", "泰国的钱币单位"],
            ["储蓄", "把一部分钱存起来"],
            ["需求", "一定要用的东西"],
            ["要求", "有也好、没有也行的东西"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"一本书 RM 8.90，买 3 本要付多少钱？",
            steps:["8.90 × 3", "8 × 3 = 24", "0.90 × 3 = 2.70", "24 + 2.70 = 26.70"],
            a:"RM 26.70"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"RM 5 − RM 2.30 = ?",
              a:"RM 2.70"
            },
            {
              q:"RM 1.20 × 4 = ?",
              a:"RM 4.80"
            },
            {
              q:"20 令吉和 20 铢的价值一样吗？",
              a:"不一样"
            },
            {
              q:"250 仙是多少令吉？",
              a:"RM 2.50"
            }
          ]
        }
      ]
    },
    {
      t:"时间与时刻",
      slides:[
        {
          kind:"opener",
          chap:"第五课",
          title:"时间与时刻",
          line:"学会看时间表、换算时间单位、算时段。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["时间表", "时间单位的关系和换算", "年历、月历和日历", "时间的加法和减法", "时间的乘法和除法", "解决问题"]
        },
        {
          kind:"idea",
          title:"时间表",
          line:"时间表告诉我们什么时候做什么。",
          d:{
            type:"timeline",
            items:["7:00 起床", "7:30 上学", "1:00 上课", "9:00 睡觉"]
          }
        },
        {
          kind:"idea",
          title:"时间单位的关系",
          line:"一天有二十四小时，一星期有七天。",
          d:{
            type:"formula",
            items:["1 天 = 24 小时", "1 周 = 7 天", "1 年 = 12 个月"]
          }
        },
        {
          kind:"idea",
          title:"时间单位的换算",
          line:"大单位换小单位用乘，小换大用除。",
          d:{
            type:"steps",
            items:["看单位", "大换小用乘", "小换大用除", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"年历、月历和日历",
          line:"日历帮我们记住日期。",
          d:{
            type:"parts",
            items:["日", "星期", "月", "年"]
          }
        },
        {
          kind:"idea",
          title:"动手做：做时间表",
          line:"自己安排一天的作息。",
          d:{
            type:"steps",
            items:["写出活动", "定下时间", "排好顺序", "照着去做"]
          }
        },
        {
          kind:"idea",
          title:"时间的加法",
          line:"分满六十，进一小时。",
          d:{
            type:"steps",
            items:["分加分", "满 60 进 1 小时", "时加时", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"时间的减法",
          line:"分不够减，向时借一。",
          d:{
            type:"steps",
            items:["分减分", "不够就借 60 分", "时减时", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"时间的加减混合运算",
          line:"先加后减，一步一步算。",
          d:{
            type:"flow",
            items:["先算第一段", "再算第二段", "合起来", "检查答案"]
          }
        },
        {
          kind:"idea",
          title:"时间的乘法",
          line:"几个同样的时段，用乘法。",
          d:{
            type:"formula",
            items:["5 × 5 小时 = 25 小时", "2 × 25 分钟 = 50 分钟"]
          }
        },
        {
          kind:"idea",
          title:"时间的乘法要换算",
          line:"秒满六十要换成分钟。",
          d:{
            type:"formula",
            items:["6 × 12 秒 = 72 秒", "72 秒 = 1 分 12 秒"]
          }
        },
        {
          kind:"idea",
          title:"时间的除法",
          line:"把时段平均分，用除法。",
          d:{
            type:"formula",
            items:["2 小时 ÷ 4 = 30 分钟"]
          }
        },
        {
          kind:"idea",
          title:"时刻和时段",
          line:"时刻是几点，时段是多久。",
          d:{
            type:"compare",
            items:["时刻：8:15", "时段：45 分钟"]
          }
        },
        {
          kind:"idea",
          title:"编故事",
          line:"用时间算式编一天的故事。",
          d:{
            type:"flow",
            items:["想活动", "定时间", "写算式", "说故事"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"找开始、经过和结束。",
          d:{
            type:"steps",
            items:["读题目", "找已知时刻", "选加或减", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"守时",
          line:"看时间，提早准备。",
          d:{
            type:"steps",
            items:["看时间", "安排事情", "提早准备", "准时到达"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["时刻", "钟面上的一个时间点"],
            ["时段", "一段时间的长短"],
            ["时间表", "安排时间的表"],
            ["换算", "把单位换成另一个单位"],
            ["守时", "准时做到"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"从 8:45 a.m. 到 10:20 a.m. 过了多久？",
            steps:["8:45 到 9:00 是 15 分钟", "9:00 到 10:00 是 1 小时", "10:00 到 10:20 是 20 分钟", "15 + 20 = 35 分钟"],
            a:"1 小时 35 分钟"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"2 小时等于多少分钟？",
              a:"120 分钟"
            },
            {
              q:"3 分钟等于多少秒？",
              a:"180 秒"
            },
            {
              q:"5 × 5 小时是多少？",
              a:"25 小时"
            },
            {
              q:"从 7:30 到 8:15 过了多久？",
              a:"45 分钟"
            }
          ]
        }
      ]
    },
    {
      t:"度量衡",
      slides:[
        {
          kind:"opener",
          chap:"第六课",
          title:"度量衡",
          line:"学会长度、质量和液体体积的换算和运算。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["长度单位的换算", "长度的加减乘除", "质量单位的换算", "质量的加减乘除", "液体体积的换算", "液体体积的加减乘除"]
        },
        {
          kind:"idea",
          title:"长度单位",
          line:"毫米、厘米、米、公里。",
          d:{
            type:"layers",
            items:["公里 km", "米 m", "厘米 cm", "毫米 mm"]
          }
        },
        {
          kind:"idea",
          title:"长度单位的换算",
          line:"一米是一百厘米。",
          d:{
            type:"formula",
            items:["1 km = 1 000 m", "1 m = 100 cm", "1 cm = 10 mm"]
          }
        },
        {
          kind:"idea",
          title:"长度的加法",
          line:"单位相同才能直接加。",
          d:{
            type:"compare",
            items:["3 m + 50 cm", "先换成厘米", "= 350 cm"]
          }
        },
        {
          kind:"idea",
          title:"长度的减法",
          line:"不够减，向大单位借。",
          d:{
            type:"steps",
            items:["统一单位", "从小的减", "不够就借", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"长度的乘法和除法",
          line:"同样的长度乘几倍，或分成几份。",
          d:{
            type:"flow",
            items:["看单位", "乘或除", "写答案", "检查"]
          }
        },
        {
          kind:"idea",
          title:"质量单位",
          line:"克和公斤。",
          d:{
            type:"formula",
            items:["1 kg = 1 000 g"]
          }
        },
        {
          kind:"idea",
          title:"质量单位的换算",
          line:"公斤换克，用乘法。",
          d:{
            type:"steps",
            items:["看单位", "乘 1 000", "写答案", "检查"]
          }
        },
        {
          kind:"idea",
          title:"质量的加法和减法",
          line:"公斤和克换算后再算。",
          d:{
            type:"compare",
            items:["2 kg + 500 g", "= 2 500 g"]
          }
        },
        {
          kind:"idea",
          title:"质量的乘法和除法",
          line:"几包同样的东西，用乘法。",
          d:{
            type:"flow",
            items:["看一包多重", "看有几包", "相乘", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"液体体积的单位",
          line:"毫升和升。",
          d:{
            type:"formula",
            items:["1 l = 1 000 ml"]
          }
        },
        {
          kind:"idea",
          title:"液体体积的换算",
          line:"升换毫升，用乘法。",
          d:{
            type:"steps",
            items:["看单位", "升换毫升乘 1 000", "写答案", "检查"]
          }
        },
        {
          kind:"idea",
          title:"液体体积的加法和减法",
          line:"单位相同才能相加。",
          d:{
            type:"compare",
            items:["1 l + 250 ml", "= 1 250 ml"]
          }
        },
        {
          kind:"idea",
          title:"液体体积的乘法和除法",
          line:"几瓶同样的水，用乘法。",
          d:{
            type:"flow",
            items:["看一瓶多少", "看有几瓶", "相乘", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"选择合适单位",
          line:"说清楚用什么单位。",
          d:{
            type:"parts",
            items:["长度", "质量", "液体体积", "时间"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"读题目，找出要量的东西。",
          d:{
            type:"steps",
            items:["读题目", "找单位", "选运算", "写答案"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["长度", "物体有多长"],
            ["质量", "物体有多重"],
            ["液体体积", "液体有多少"],
            ["公斤", "一千克"],
            ["毫升", "一千分之一升"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"2 公斤 350 克加 1 公斤 800 克是多少？",
            steps:["2 kg 350 g = 2 350 g", "1 kg 800 g = 1 800 g", "2 350 + 1 800 = 4 150 g", "4 150 g = 4 kg 150 g"],
            a:"4 公斤 150 克"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"3 米等于多少厘米？",
              a:"300 厘米"
            },
            {
              q:"2 公斤等于多少克？",
              a:"2 000 克"
            },
            {
              q:"1 500 毫升等于多少升？",
              a:"1.5 升"
            },
            {
              q:"4 公里等于多少米？",
              a:"4 000 米"
            }
          ]
        }
      ]
    },
    {
      t:"空间",
      slides:[
        {
          kind:"opener",
          chap:"第七课",
          title:"空间",
          line:"认识棱柱体、多边形和对称轴。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["认识棱柱体", "棱柱体的特征", "棱柱体和非棱柱体", "多边形", "设计图案", "对称轴"]
        },
        {
          kind:"idea",
          title:"认识棱柱体",
          line:"棱柱体有两个互相平行的底面。",
          d:{
            type:"layers",
            items:["底面", "侧面", "棱"]
          }
        },
        {
          kind:"idea",
          title:"棱柱体按底面命名",
          line:"底面是三角形就叫三角棱柱体。",
          d:{
            type:"flow",
            items:["看底面形状", "说出名称", "三角棱柱体", "长方棱柱体"]
          }
        },
        {
          kind:"idea",
          title:"三角棱柱体",
          line:"底面是三角形。",
          d:{
            type:"parts",
            items:["三角形底面", "两个底面", "三个侧面"]
          }
        },
        {
          kind:"idea",
          title:"长方棱柱体",
          line:"底面是长方形。",
          d:{
            type:"parts",
            items:["长方形底面", "两个底面", "四个侧面"]
          }
        },
        {
          kind:"idea",
          title:"正方棱柱体",
          line:"底面是正方形，也是一种长方棱柱体。",
          d:{
            type:"compare",
            items:["正方棱柱体", "也是长方棱柱体"]
          }
        },
        {
          kind:"idea",
          title:"棱柱体的特征",
          line:"数一数顶点、边和面。",
          d:{
            type:"steps",
            items:["数顶点", "数边", "数底面", "数侧面"]
          }
        },
        {
          kind:"idea",
          title:"棱柱体和非棱柱体",
          line:"底面不平行、大小不同就不是棱柱体。",
          d:{
            type:"compare",
            items:["棱柱体：底面平行相同", "非棱柱体：不符合"]
          }
        },
        {
          kind:"idea",
          title:"柱体、锥体和球体",
          line:"立体图形可以分成几类。",
          d:{
            type:"parts",
            items:["棱柱体", "圆柱体", "锥体", "球体"]
          }
        },
        {
          kind:"idea",
          title:"多边形",
          line:"三条或以上直边组成的平面图形。",
          d:{
            type:"parts",
            items:["三角形", "四边形", "五边形", "六边形"]
          }
        },
        {
          kind:"idea",
          title:"正多边形",
          line:"每条边一样长，每个角一样大。",
          d:{
            type:"compare",
            items:["正五边形", "5 条一样长的边"]
          }
        },
        {
          kind:"idea",
          title:"数一数顶点和边",
          line:"正多边形的顶点和边一样多。",
          d:{
            type:"formula",
            items:["5 个顶点 = 5 条边", "6 个顶点 = 6 条边"]
          }
        },
        {
          kind:"idea",
          title:"设计图案",
          line:"用多边形拼出图案。",
          d:{
            type:"flow",
            items:["选图形", "排一排", "拼成图案", "说出名称"]
          }
        },
        {
          kind:"idea",
          title:"对称轴",
          line:"沿虚线对折，两边完全重合。",
          d:{
            type:"steps",
            items:["找出虚线", "对折", "看是否重合", "是就画出来"]
          }
        },
        {
          kind:"idea",
          title:"对称轴不止一条",
          line:"有些图形有好几条对称轴。",
          d:{
            type:"compare",
            items:["正方形：4 条", "正五边形：5 条"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"先看要求什么，再数一数。",
          d:{
            type:"steps",
            items:["读题目", "看要求", "数一数", "写答案"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["棱柱体", "底面平行且大小相同的立体图形"],
            ["底面", "棱柱体上下两个平面"],
            ["侧面", "棱柱体旁边的面"],
            ["多边形", "三条或以上直边组成的平面"],
            ["对称轴", "对折后两边重合的虚线"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"一个棱柱体的底面是五边形，它有几个侧面？",
            steps:["底面是五边形", "五边形有 5 条边", "每条边对应一个侧面", "所以有 5 个侧面"],
            a:"5 个侧面"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"三角棱柱体的底面是什么形状？",
              a:"三角形"
            },
            {
              q:"正方形有几条对称轴？",
              a:"4 条"
            },
            {
              q:"正六边形有几条边？",
              a:"6 条"
            },
            {
              q:"球体是棱柱体吗？",
              a:"不是"
            }
          ]
        }
      ]
    },
    {
      t:"坐标",
      slides:[
        {
          kind:"opener",
          chap:"第八课",
          title:"坐标",
          line:"用格子和方向说出位置。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["认识位置", "确认位置", "东、南、西、北", "用方向说位置", "看地图找地方", "解决问题"]
        },
        {
          kind:"idea",
          title:"认识位置",
          line:"用格子和方向说出位置。",
          d:{
            type:"parts",
            items:["参考点", "格子", "方向", "位置"]
          }
        },
        {
          kind:"idea",
          title:"从参考点出发",
          line:"从某人的格子算起，向右向上数。",
          d:{
            type:"steps",
            items:["找参考点", "向右数", "向上数", "说出位置"]
          }
        },
        {
          kind:"idea",
          title:"确认位置",
          line:"说出向右几格、向上几格。",
          d:{
            type:"formula",
            items:["向右 3 格，向上 2 格"]
          }
        },
        {
          kind:"idea",
          title:"格子上的位置",
          line:"每个格子都有一个位置。",
          d:{
            type:"compare",
            items:["向右 3 格", "向上 2 格", "位置不同"]
          }
        },
        {
          kind:"idea",
          title:"找一找位置",
          line:"按指示找到那个格子。",
          d:{
            type:"steps",
            items:["找参考点", "向右走", "向上走", "找到格子"]
          }
        },
        {
          kind:"idea",
          title:"东南西北",
          line:"四个方向帮我们认路。",
          d:{
            type:"parts",
            items:["东", "南", "西", "北"]
          }
        },
        {
          kind:"idea",
          title:"辨认方向",
          line:"面向日出的方向就是东。",
          d:{
            type:"flow",
            items:["右手向东", "背后是西", "左边是北", "右边是南"]
          }
        },
        {
          kind:"idea",
          title:"用方向说位置",
          line:"学校的西边是图书馆。",
          d:{
            type:"compare",
            items:["西边：图书馆", "南边：体育馆"]
          }
        },
        {
          kind:"idea",
          title:"方向和格子一起用",
          line:"先说方向，再说几格。",
          d:{
            type:"steps",
            items:["看方向", "数格子", "说出位置", "检查"]
          }
        },
        {
          kind:"idea",
          title:"看地图找地方",
          line:"地图上有方向标。",
          d:{
            type:"parts",
            items:["方向标", "地点", "路线", "距离"]
          }
        },
        {
          kind:"idea",
          title:"位置在生活里",
          line:"座位表、地图都用位置。",
          d:{
            type:"parts",
            items:["座位表", "地图", "停车场", "书架"]
          }
        },
        {
          kind:"idea",
          title:"说说你的位置",
          line:"说出自己在课室的位置。",
          d:{
            type:"flow",
            items:["找参考点", "说方向", "说几格", "请同学找"]
          }
        },
        {
          kind:"idea",
          title:"走一走，找一找",
          line:"按指示走到目的地。",
          d:{
            type:"steps",
            items:["听指示", "转对方向", "数步子", "到达"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"看清是问方向还是问格子。",
          d:{
            type:"steps",
            items:["读题目", "看要求", "数一数", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"检查答案",
          line:"方向写反就错了。",
          d:{
            type:"flow",
            items:["写答案", "先看方向", "再看格子", "检查"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["参考点", "从哪里开始数的位置"],
            ["方向", "东南西北"],
            ["格子", "方格纸上的小格"],
            ["位置", "在什么地方"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"从洋洋的格子向右 3 格、向上 2 格，是谁的格子？",
            steps:["找到洋洋的格子", "向右数 3 格", "向上数 2 格", "那是丽梅的格子"],
            a:"丽梅的格子"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"学校在西边的是什么地方？",
              a:"图书馆"
            },
            {
              q:"面向日出，右手边是什么方向？",
              a:"东"
            },
            {
              q:"向右 3 格、向上 2 格，先数哪一个？",
              a:"先向右"
            }
          ]
        }
      ]
    },
    {
      t:"数据处理",
      slides:[
        {
          kind:"opener",
          chap:"第九课",
          title:"数据处理",
          line:"收集数据，用统计图把数据说清楚。"
        },
        {
          kind:"index",
          title:"本课内容",
          items:["收集、分类和整理数据", "象形和条形统计图", "饼分图", "选择统计图", "用数据做决定", "解决问题"]
        },
        {
          kind:"idea",
          title:"收集数据",
          line:"把看到的事情记下来。",
          d:{
            type:"steps",
            items:["提出问题", "问一问", "记下来", "数一数"]
          }
        },
        {
          kind:"idea",
          title:"分类数据",
          line:"把相同的放在一起。",
          d:{
            type:"parts",
            items:["水果", "颜色", "动物", "天气"]
          }
        },
        {
          kind:"idea",
          title:"整理数据",
          line:"把数据排好，更容易看。",
          d:{
            type:"steps",
            items:["收集", "分类", "计数", "记录"]
          }
        },
        {
          kind:"idea",
          title:"象形统计图",
          line:"用图表示数量。",
          d:{
            type:"steps",
            items:["看标题", "看图例", "数一数", "说数量"]
          }
        },
        {
          kind:"idea",
          title:"条形统计图",
          line:"用长条表示数量。",
          d:{
            type:"layers",
            items:["标题", "横轴", "纵轴", "长条"]
          }
        },
        {
          kind:"idea",
          title:"饼分图",
          line:"几个扇形组成一个圆。",
          d:{
            type:"parts",
            items:["圆", "扇形", "图例", "标题"]
          }
        },
        {
          kind:"idea",
          title:"读饼分图",
          line:"看扇形旁边的数目。",
          d:{
            type:"steps",
            items:["看标题", "看图例", "读数目", "比一比"]
          }
        },
        {
          kind:"idea",
          title:"饼分图里最多和最少",
          line:"扇形最大表示最多。",
          d:{
            type:"compare",
            items:["最大的扇形：最多", "最小的扇形：最少"]
          }
        },
        {
          kind:"idea",
          title:"饼分图的总数",
          line:"各部分加起来是总数。",
          d:{
            type:"formula",
            items:["40 + 25 + 20 + 15 = 100"]
          }
        },
        {
          kind:"idea",
          title:"选择统计图",
          line:"比多少用条形图，看比例用饼分图。",
          d:{
            type:"compare",
            items:["比多少：条形图", "看部分占多少：饼分图"]
          }
        },
        {
          kind:"idea",
          title:"数据告诉我们什么",
          line:"从数据里找出答案。",
          d:{
            type:"flow",
            items:["看图", "找数据", "想一想", "说出来"]
          }
        },
        {
          kind:"idea",
          title:"用数据做决定",
          line:"数据帮我们选得更好。",
          d:{
            type:"steps",
            items:["看数据", "比一比", "选一选", "说理由"]
          }
        },
        {
          kind:"idea",
          title:"解决问题",
          line:"用统计图回答题目。",
          d:{
            type:"steps",
            items:["读题目", "找数据", "算一算", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"检查统计图",
          line:"数目要和图形一样。",
          d:{
            type:"flow",
            items:["数一数", "对数目", "检查标题", "写答案"]
          }
        },
        {
          kind:"idea",
          title:"生活中的统计",
          line:"统计帮助我们做决定。",
          d:{
            type:"parts",
            items:["班上的爱好", "天气", "水果", "书本"]
          }
        },
        {
          kind:"terms",
          title:"重要词语",
          terms:[
            ["数据", "收集到的资料"],
            ["饼分图", "用扇形组成一个圆的统计图"],
            ["扇形", "饼分图里的一块"],
            ["图例", "说明各部分是什么"],
            ["统计图", "用图表示数量"]
          ]
        },
        {
          kind:"example",
          title:"例题",
          ex:{
            q:"饼分图里有果树 40 棵、蔬菜 25 棵、花树 20 棵、草药 15 棵，一共多少棵？",
            steps:["把各部分加起来", "40 + 25 = 65", "65 + 20 = 85", "85 + 15 = 100"],
            a:"100 棵"
          }
        },
        {
          kind:"quiz",
          title:"检查理解",
          qs:[
            {
              q:"饼分图由什么组成？",
              a:"几个扇形组成一个圆"
            },
            {
              q:"哪个扇形最大？",
              a:"数量最多的那部分"
            },
            {
              q:"要看各部分占多少，用哪种统计图？",
              a:"饼分图"
            },
            {
              q:"总数怎么算？",
              a:"各部分相加"
            }
          ]
        }
      ]
    }
  ]
}
