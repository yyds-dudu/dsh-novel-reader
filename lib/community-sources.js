/**
 * 社区书源包（自动生成，请勿手改）。
 * 生成时间: 2026-12-01T03:05:34.017Z
 *
 * status 含义：
 *   ok       - 搜索/目录/正文三阶段实测通过
 *   partial  - 搜索能出结果，目录或正文未通过（可能临时故障）
 *   unknown  - 站点疑似存活但未验证
 *
 * 这些站点多为第三方小说站，仅供个人学习与本地测试，请勿传播。
 */
export const COMMUNITY_SOURCES = [
  {
    "id": "src:xbotaodz.info",
    "host": "xbotaodz.info",
    "name": "快眼看书4",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1914,
      "contentLen": 2892
    },
    "spec": {
      "bookSourceName": "快眼看书4",
      "bookSourceUrl": "http://www.xbotaodz.info",
      "searchUrl": "http://www.xbotaodz.info/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.info@tag.span.1@text",
        "bookList": "class.librarylist@tag.li",
        "bookUrl": "class.info@tag.span.0@tag.a@href",
        "coverUrl": "class.pt-ll-l@tag.a@tag.img@src",
        "lastChapter": "class.last@tag.a@text",
        "name": "class.info@tag.span.0@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "class.novelinfo-l@tag.li.0@text##作者：",
        "coverUrl": "class.novelinfo-r@tag.a@tag.img@src",
        "intro": "class.novelintro@text##各位书友要是.*",
        "kind": "[property=\"og:novel:category\"]@content&&[property=\"og:novel:status\"]@content",
        "lastChapter": "class.novelinfo-l@li@a@text",
        "name": "class.w-left@tag.h1@text"
      },
      "ruleToc": {
        "chapterList": "class.fulldir@tag.ul@tag.li@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.chaptercontent@textNodes"
      }
    }
  },
  {
    "id": "src:booksky.cc",
    "host": "booksky.cc",
    "name": "快眼看书",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1914,
      "contentLen": 2892
    },
    "spec": {
      "bookSourceName": "快眼看书",
      "bookSourceUrl": "http://www.booksky.cc",
      "searchUrl": "http://www.booksky.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.info@tag.span.1@text",
        "bookList": "class.librarylist@tag.li",
        "bookUrl": "class.info@tag.span.0@tag.a@href",
        "coverUrl": "class.pt-ll-l@tag.a@tag.img@src",
        "lastChapter": "class.last@tag.a@text",
        "name": "class.info@tag.span.0@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "class.novelinfo-l@tag.li.0@text##作者：",
        "coverUrl": "class.novelinfo-r@tag.a@tag.img@src",
        "intro": "class.novelintro@text##各位书友要是.*",
        "kind": "[property=\"og:novel:category\"]@content&&[property=\"og:novel:status\"]@content",
        "lastChapter": "class.novelinfo-l@li@a@text",
        "name": "class.w-left@tag.h1@text"
      },
      "ruleToc": {
        "chapterList": "class.fulldir@tag.ul@tag.li@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.chaptercontent@textNodes"
      }
    }
  },
  {
    "id": "src:xbotaodz.com",
    "host": "xbotaodz.com",
    "name": "快眼看书（优+）",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1914,
      "contentLen": 2892
    },
    "spec": {
      "bookSourceName": "快眼看书（优+）",
      "bookSourceUrl": "http://www.xbotaodz.com",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.info@tag.span.1@text",
        "bookList": "class.librarylist@tag.li",
        "bookUrl": "class.info@tag.span.0@tag.a@href",
        "coverUrl": "class.pt-ll-l@tag.a@tag.img@src",
        "lastChapter": "class.last@tag.a@text",
        "name": "class.info@tag.span.0@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "class.novelinfo-l@tag.li.0@text##作者：",
        "coverUrl": "class.novelinfo-r@tag.a@tag.img@src",
        "intro": "class.novelintro@text",
        "name": "class.w-left@tag.h1@text"
      },
      "ruleToc": {
        "chapterList": "class.fulldir@tag.ul@tag.li@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.chaptercontent@textNodes"
      }
    }
  },
  {
    "id": "src:aixiashu.com",
    "host": "aixiashu.com",
    "name": "爱下书小1",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1661,
      "contentLen": 2911
    },
    "spec": {
      "bookSourceName": "爱下书小1",
      "bookSourceUrl": "http://www.aixiashu.com",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.even.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.even.0@tag.a.0@href",
        "kind": "class.odd.2@text&&class.even.2@text",
        "lastChapter": "class.odd.0@tag.a.0@text",
        "name": "class.even.0@tag.a@text",
        "wordCount": "class.odd.1@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.sidebar@id.fmimg@tag.img.0@src",
        "intro": "id.maininfo@id.intro@tag.p@textNodes"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@textNodes"
      }
    }
  },
  {
    "id": "src:aixiashu.la",
    "host": "aixiashu.la",
    "name": "爱下书网2",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1661,
      "contentLen": 2911
    },
    "spec": {
      "bookSourceName": "爱下书网2",
      "bookSourceUrl": "http://www.aixiashu.la/",
      "searchUrl": "modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.even.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.even.0@tag.a.0@href",
        "kind": "class.odd.2@text&&class.even.2@text",
        "lastChapter": "class.odd.0@tag.a.0@text",
        "name": "class.even.0@tag.a@text",
        "wordCount": "class.odd.1@text"
      },
      "ruleBookInfo": {
        "author": "[property$=author]@content||.row a.0@text",
        "coverUrl": "id.sidebar@id.fmimg@tag.img.0@src",
        "intro": "id.maininfo@id.intro@tag.p@textNodes",
        "kind": "[property~=category|status|update_time]@content",
        "lastChapter": "[property$=latest_chapter_name]@content||.col-md-8.1@text",
        "name": "[property$=book_name]@content||h1@text"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@textNodes",
        "imageStyle": "0"
      }
    }
  },
  {
    "id": "src:x23us.us",
    "host": "x23us.us",
    "name": "顶点小说",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1653,
      "contentLen": 2837
    },
    "spec": {
      "bookSourceName": "顶点小说",
      "bookSourceUrl": "http://www.x23us.us",
      "searchUrl": "http://www.x23us.us/modules/article/search.php?q={{key}},{\n  \"charset\": \"utf-8\"\n}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.odd.0@tag.a.0@href",
        "lastChapter": "class.even@tag.a.0@text",
        "name": "class.odd.0@tag.a.0@text"
      },
      "ruleBookInfo": {
        "author": "class.fl@tag.td.1@text",
        "coverUrl": "id.fmimg@tag.img.0@src",
        "init": "",
        "intro": "id.intro@text",
        "name": "id.content@tag.h1.0@text##\\s*全文阅读"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:yetianlian.cc",
    "host": "yetianlian.cc",
    "name": "夜天连看",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1914,
      "contentLen": 2954
    },
    "spec": {
      "bookSourceName": "夜天连看",
      "bookSourceUrl": "http://www.yetianlian.cc",
      "searchUrl": "http://www.yetianlian.cc/s.php?ie=utf-8&q={{key}}",
      "ruleSearch": {
        "author": "class.author@text##作者：",
        "bookList": "class.bookbox",
        "bookUrl": "tag.a.1@href",
        "coverUrl": "tag.img@src",
        "intro": "tag.p@text",
        "kind": "class.cat@text##分类：",
        "lastChapter": "class.update@tag.a@text",
        "name": "tag.h4@text"
      },
      "ruleBookInfo": {
        "author": "class.info@tag.span.0@text##作者：",
        "coverUrl": "class.cover@tag.img@src",
        "intro": "class.intro@text##简介：|作者.*",
        "kind": "class.info@tag.span.1@text##分类：",
        "lastChapter": "class.info@class.last.1@tag.a@text&&class.info@class.last.0@text##更新时间：|..\\:.*",
        "name": "class.info@tag.h2@text",
        "wordCount": "class.info@tag.span.3@text##字数："
      },
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html",
        "imageStyle": "0",
        "replaceRegex": "##http://www.yetianlian.com.*.html|请记住本书首发.*"
      }
    }
  },
  {
    "id": "src:yetianlian.la",
    "host": "yetianlian.la",
    "name": "夜天连看",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1914,
      "contentLen": 2954
    },
    "spec": {
      "bookSourceName": "夜天连看",
      "bookSourceUrl": "http://www.yetianlian.la/",
      "searchUrl": "http://www.yetianlian.la/s.php?ie=gbk&q={{key}}",
      "ruleSearch": {
        "author": "class.author@text##作者：",
        "bookList": "class.bookbox",
        "bookUrl": "tag.a.1@href",
        "coverUrl": "tag.img@src",
        "intro": "tag.p@text",
        "kind": "class.cat@text##分类：",
        "lastChapter": "class.update@tag.a@text",
        "name": "tag.h4@text"
      },
      "ruleBookInfo": {
        "author": "class.info@tag.span.0@text##作者：",
        "coverUrl": "class.cover@tag.img@src",
        "intro": "class.intro@text##简介：|作者.*",
        "kind": "class.info@tag.span.1@text##分类：",
        "lastChapter": "class.info@class.last.1@tag.a@text&&class.info@class.last.0@text##更新时间：|..\\:.*",
        "name": "class.info@tag.h2@text",
        "wordCount": "class.info@tag.span.3@text##字数："
      },
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html",
        "imageStyle": "0",
        "replaceRegex": "##http://www.yetianlian.com.*.html|请记住本书首发.*"
      }
    }
  },
  {
    "id": "src:yetianlian.com",
    "host": "yetianlian.com",
    "name": "夜天连看#2",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1914,
      "contentLen": 2954
    },
    "spec": {
      "bookSourceName": "夜天连看#2",
      "bookSourceUrl": "http://www.yetianlian.com",
      "searchUrl": "http://www.yetianlian.com/s.php?ie=gbk&q={{key}}",
      "ruleSearch": {
        "author": "class.author@text##作者：",
        "bookList": "class.bookbox",
        "bookUrl": "tag.a.1@href",
        "coverUrl": "tag.img@src",
        "intro": "tag.p@text",
        "kind": "class.cat@text##分类：",
        "lastChapter": "class.update@tag.a@text",
        "name": "tag.h4@text"
      },
      "ruleBookInfo": {
        "author": "class.info@tag.span.0@text##作者：",
        "coverUrl": "class.cover@tag.img@src",
        "intro": "class.intro@text##简介：|作者.*",
        "kind": "class.info@tag.span.1@text##分类：",
        "lastChapter": "class.info@class.last.1@tag.a@text&&class.info@class.last.0@text##更新时间：|..\\:.*",
        "name": "class.info@tag.h2@text",
        "wordCount": "class.info@tag.span.3@text##字数："
      },
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html",
        "imageStyle": "0",
        "replaceRegex": "##http://www.yetianlian.com.*.html|请记住本书首发.*"
      }
    }
  },
  {
    "id": "src:yetianlian.org",
    "host": "yetianlian.org",
    "name": "夜天连看",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1914,
      "contentLen": 2954
    },
    "spec": {
      "bookSourceName": "夜天连看",
      "bookSourceUrl": "http://www.yetianlian.org",
      "searchUrl": "http://www.yetianlian.org/s.php?ie=utf-8&q={{key}}",
      "ruleSearch": {
        "author": "class.author@text##作者：",
        "bookList": "class.bookbox",
        "bookUrl": "tag.a.1@href",
        "checkKeyWord": "万古神帝",
        "coverUrl": "tag.img@src",
        "intro": "tag.p@text",
        "kind": "class.cat@text##分类：",
        "lastChapter": "class.update@tag.a@text",
        "name": "tag.h4@text"
      },
      "ruleBookInfo": {
        "author": "class.info@tag.span.0@text##作者：",
        "coverUrl": "class.cover@tag.img@src",
        "init": "",
        "intro": "class.intro@text##简介：|作者.*",
        "kind": "class.info@tag.span.1@text##分类：",
        "lastChapter": "class.info@class.last.1@tag.a@text&&class.info@class.last.0@text##更新时间：|..\\:.*",
        "name": "class.info@tag.h2@text",
        "wordCount": "class.info@tag.span.3@text##字数："
      },
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html",
        "imageStyle": "0",
        "replaceRegex": "##http://www.yetianlian.*.html|请记住本书首发.*|"
      }
    }
  },
  {
    "id": "src:kenshuzw.com",
    "host": "kenshuzw.com",
    "name": "啃书小说1",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1680,
      "contentLen": 3022
    },
    "spec": {
      "bookSourceName": "啃书小说1",
      "bookSourceUrl": "http://www.kenshuzw.com",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "tag.p.0@text##.*：",
        "bookList": "class.item",
        "bookUrl": "tag.a.1@href",
        "coverUrl": "tag.img@src",
        "intro": "tag.p.1@text",
        "kind": "tag.p.2@text##.*：",
        "lastChapter": "",
        "name": "tag.a.1@text",
        "wordCount": ""
      },
      "ruleBookInfo": {
        "author": "[property=\"og:novel:author\"]@content",
        "coverUrl": "[property=\"og:image\"]content",
        "intro": "[property=\"og:description\"]@content",
        "kind": "[property=\"og:novel:category\"]@content##小说",
        "lastChapter": "[property=\"og:novel:latest_chapter_name\"]@content##正文.",
        "name": "[property=\"og:novel:book_name\"]@content",
        "tocUrl": "text.查看目录@href",
        "wordCount": ""
      },
      "ruleToc": {
        "chapterList": "class.chapter-list@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "class.article-con@textNodes",
        "imageStyle": "0",
        "replaceRegex": "##无弹窗小说网|最新章节阅读"
      }
    }
  },
  {
    "id": "src:b5200.net",
    "host": "b5200.net",
    "name": "笔趣阁#2",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2821
    },
    "spec": {
      "bookSourceName": "笔趣阁#2",
      "bookSourceUrl": "http://www.b5200.net",
      "searchUrl": "http://www.b5200.net/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr",
        "bookUrl": "class.odd.0@tag.a.0@href",
        "lastChapter": "class.even.0@tag.a.0@text",
        "name": "class.odd.0@tag.a.0@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg.0@tag.img.0@src",
        "intro": "id.intro.0@tag.p.0@text"
      },
      "ruleToc": {
        "chapterList": "class.box_con@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "tag.h1.0@textNodes&&id.content@tag.p@text##(第.{1,8}章)\\s*?(\\S*?)\\s*?\\S+?正文卷\\1\\2"
      }
    }
  },
  {
    "id": "src:abcbiquge.com",
    "host": "abcbiquge.com",
    "name": "笔趣阁4",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2800
    },
    "spec": {
      "bookSourceName": "笔趣阁4",
      "bookSourceUrl": "http://m.abcbiquge.com/",
      "searchUrl": "https://www.biquge5200.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.odd.0@tag.a@href",
        "lastChapter": "class.even.0@tag.a@text",
        "name": "class.odd.0@tag.a@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg@tag.img.0@src",
        "intro": "id.intro@text"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:biquge5200.cc",
    "host": "biquge5200.cc",
    "name": "笔趣阁129",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2800
    },
    "spec": {
      "bookSourceName": "笔趣阁129",
      "bookSourceUrl": "https://www.biquge5200.cc",
      "searchUrl": "https://www.biquge5200.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.odd.0@tag.a@href",
        "lastChapter": "class.even.0@tag.a@text",
        "name": "class.odd.0@tag.a@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg@tag.img.0@src",
        "intro": "id.intro@text"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:biquge5200.cc-",
    "host": "biquge5200.cc-",
    "name": "笔趣阁14",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2800
    },
    "spec": {
      "bookSourceName": "笔趣阁14",
      "bookSourceUrl": "https://www.biquge5200.cc-By Dark",
      "searchUrl": "https://www.biquge5200.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr",
        "bookUrl": "class.odd.0@tag.a.0@href",
        "lastChapter": "class.even.0@tag.a.0@text",
        "name": "class.odd.0@tag.a.0@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg.0@tag.img.0@src",
        "intro": "id.intro.0@tag.p.0@text"
      },
      "ruleToc": {
        "chapterList": "class.box_con@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@tag.p@text"
      }
    }
  },
  {
    "id": "src:biquge.cc-",
    "host": "biquge.cc-",
    "name": "笔趣阁",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2800
    },
    "spec": {
      "bookSourceName": "笔趣阁",
      "bookSourceUrl": "https://www.biquge.cc-By Dark",
      "searchUrl": "https://www.biquge5200.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr",
        "bookUrl": "class.odd.0@tag.a.0@href",
        "lastChapter": "class.even.0@tag.a.0@text",
        "name": "class.odd.0@tag.a.0@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg.0@tag.img.0@src",
        "intro": "id.intro.0@tag.p.0@text"
      },
      "ruleToc": {
        "chapterList": "class.box_con@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@tag.p@text"
      }
    }
  },
  {
    "id": "src:biquge.cc",
    "host": "biquge.cc",
    "name": "笔趣阁cc",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 49,
      "chapters": 1676,
      "contentLen": 2800
    },
    "spec": {
      "bookSourceName": "笔趣阁cc",
      "bookSourceUrl": "https://www.biquge.cc",
      "searchUrl": "https://www.biquge5200.cc/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr!0",
        "bookUrl": "class.odd.0@tag.a@href",
        "lastChapter": "class.even.0@tag.a@text",
        "name": "class.odd.0@tag.a@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg@tag.img.0@src",
        "intro": "id.intro@text"
      },
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:aixiawx.com",
    "host": "aixiawx.com",
    "name": "aixiawx.com",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 50,
      "chapters": 1313,
      "contentLen": 3318
    },
    "spec": {
      "bookSourceName": "aixiawx.com",
      "bookSourceUrl": "http://www.aixiawx.com",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "bookList": "class.grid@tag.tr!0",
        "name": "class.even.0@tag.a@text",
        "author": "class.even.1@text",
        "bookUrl": "class.even.0@tag.a.0@href"
      },
      "ruleBookInfo": {},
      "ruleToc": {
        "chapterList": "id.list@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@textNodes"
      }
    }
  },
  {
    "id": "src:ibotaodz.com",
    "host": "ibotaodz.com",
    "name": "ibotaodz.com",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1314,
      "contentLen": 3134
    },
    "spec": {
      "bookSourceName": "ibotaodz.com",
      "bookSourceUrl": "http://www.ibotaodz.com",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "bookList": "class.librarylist@tag.li",
        "name": "class.info@tag.span.0@tag.a@text",
        "author": "class.info@tag.span.1@text",
        "bookUrl": "class.info@tag.span.0@tag.a@href"
      },
      "ruleBookInfo": {},
      "ruleToc": {
        "chapterList": "class.fulldir@tag.ul@tag.li@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.chaptercontent@textNodes"
      }
    }
  },
  {
    "id": "src:rulianshi.cc",
    "host": "rulianshi.cc",
    "name": "rulianshi.cc",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1314,
      "contentLen": 3190
    },
    "spec": {
      "bookSourceName": "rulianshi.cc",
      "bookSourceUrl": "http://www.rulianshi.cc",
      "searchUrl": "/s.php?ie=utf-8&q={{key}}",
      "ruleSearch": {
        "bookList": "class.bookbox",
        "name": "tag.h4@text",
        "author": "class.author@text##作者：",
        "bookUrl": "tag.a.1@href"
      },
      "ruleBookInfo": {},
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:ibotaodz.org",
    "host": "ibotaodz.org",
    "name": "ibotaodz.org",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1314,
      "contentLen": 3134
    },
    "spec": {
      "bookSourceName": "ibotaodz.org",
      "bookSourceUrl": "http://www.ibotaodz.org",
      "searchUrl": "/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "bookList": "class.librarylist@tag.li",
        "name": "class.info@tag.span.0@tag.a@text",
        "author": "class.info@tag.span.1@text",
        "bookUrl": "class.info@tag.span.0@tag.a@href"
      },
      "ruleBookInfo": {},
      "ruleToc": {
        "chapterList": "class.fulldir@tag.ul@tag.li@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.chaptercontent@textNodes"
      }
    }
  },
  {
    "id": "src:rulianshi.org",
    "host": "rulianshi.org",
    "name": "rulianshi.org",
    "group": "社区验证",
    "enabled": true,
    "status": "ok",
    "stats": {
      "search": 100,
      "chapters": 1314,
      "contentLen": 3190
    },
    "spec": {
      "bookSourceName": "rulianshi.org",
      "bookSourceUrl": "http://www.rulianshi.org",
      "searchUrl": "/s.php?ie=utf-8&q={{key}}",
      "ruleSearch": {
        "bookList": "class.bookbox",
        "name": "tag.h4@text",
        "author": "class.author@text##作者：",
        "bookUrl": "tag.a.1@href"
      },
      "ruleBookInfo": {},
      "ruleToc": {
        "chapterList": "class.listmain@tag.dd!0:1:2:3:4:5:6:7:8:9:10:11",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@html"
      }
    }
  },
  {
    "id": "src:feishuwx.la",
    "host": "feishuwx.la",
    "name": "奇塔小说",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 50,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "奇塔小说",
      "bookSourceUrl": "http://www.feishuwx.la",
      "searchUrl": "http://www.feishuwx.la/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.li6.0@text",
        "bookList": "class.booksList9_ul",
        "bookUrl": "class.li3.0@tag.a.1@href",
        "coverUrl": "tag.img@src",
        "lastChapter": "class.li3.1@tag.a@text",
        "name": "class.li3.0@tag.a.1@text"
      },
      "ruleBookInfo": {
        "author": "class.novelinfo-l@tag.li.0@text##作者：",
        "coverUrl": "class.novelinfo-r@tag.a@tag.img@src||id.book-detail-desc-view@tag.img@src",
        "intro": "class.novelintro@text##各位书友要是.*||class.txt intro scrolly@tag.p.0@text",
        "lastChapter": "class.novelinfo-l@li@a@text",
        "name": "class.w-left@tag.h1@text"
      },
      "ruleToc": {
        "chapterList": "class.booklist clearfix@tag.ul!0:1@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href##(http://www.feishuwx.la/.*/\\d+)"
      },
      "ruleContent": {
        "content": "id.htmlContent@html##www.feishuwx.com|天才壹秒.*小說閱讀。|手机用户请浏览阅读，更优质的阅读体验。"
      }
    }
  },
  {
    "id": "src:zhuishushenqi.com",
    "host": "zhuishushenqi.com",
    "name": "追书神器",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 40,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "追书神器",
      "bookSourceUrl": "http://www.zhuishushenqi.com",
      "searchUrl": "/search?val={{key}}&page={{page}}",
      "ruleSearch": {
        "author": "class.author@text##\\|.*|\\s",
        "bookList": "class.books-list@tag.div!0",
        "bookUrl": "class.name@tag.a@href",
        "coverUrl": "class.cover@src",
        "intro": "class.desc@text",
        "name": "class.name@text"
      },
      "ruleBookInfo": {
        "kind": "class.tags@text",
        "lastChapter": "class.book-section.1@tag.ul@tag.li.0@tag.a@text"
      },
      "ruleToc": {
        "chapterList": "class.book-section.2@tag.ul@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "class.inner-text@html"
      }
    }
  },
  {
    "id": "src:m.sfacg.com",
    "host": "m.sfacg.com",
    "name": "轻小说吧",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 28,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "轻小说吧",
      "bookSourceUrl": "http://www.m.sfacg.com",
      "searchUrl": "http://s.sfacg.com/?Key={{key}}&S=1&SS=0",
      "ruleSearch": {
        "author": "tag.br@text##.综合信息：|\\/.*",
        "bookList": "tag.ul",
        "bookUrl": "tag.a@href",
        "coverUrl": "tag.img@src",
        "name": "tag.a.0@text"
      },
      "ruleBookInfo": {
        "tocUrl": "text.点击阅读@href"
      },
      "ruleToc": {
        "chapterList": "class.catalog-list@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "class.article-content font16@html",
        "imageStyle": "0"
      }
    }
  },
  {
    "id": "src:sfacg.com",
    "host": "sfacg.com",
    "name": "SF轻小说#3",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 28,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "SF轻小说#3",
      "bookSourceUrl": "http://www.sfacg.com",
      "searchUrl": "http://s.sfacg.com/?Key={{key}}&S=1&SS=0",
      "ruleSearch": {
        "author": "tag.br@text##.综合信息：|\\/.*",
        "bookList": "tag.ul",
        "bookUrl": "tag.a@href",
        "coverUrl": "tag.img@src",
        "name": "tag.a.0@text"
      },
      "ruleBookInfo": {
        "tocUrl": "text.点击阅读@href"
      },
      "ruleToc": {
        "chapterList": "class.catalog-list@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "class.article-content font16@html"
      }
    }
  },
  {
    "id": "src:heiyan.com",
    "host": "heiyan.com",
    "name": "黑岩阅读",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "黑岩阅读",
      "bookSourceUrl": "https://www.heiyan.com",
      "searchUrl": "https://search.heiyan.com/web/search?queryString={{key}}&page={{page}}",
      "ruleSearch": {
        "author": "authorname##<[^>]+>",
        "bookList": "data.content[*]",
        "bookUrl": "https://www.heiyan.com/chapter/{{@json:id}}/",
        "coverUrl": "https://b.heiyanimg.com/book/{{@json:id}}.jpg",
        "kind": "sortname",
        "lastChapter": "lastchaptername",
        "name": "name##<[^>]+>"
      },
      "ruleBookInfo": {
        "intro": "pre.note@text",
        "kind": "@css:a:contains(书库)+a@text"
      },
      "ruleToc": {
        "chapterList": "li[id^=chapter]",
        "chapterName": "a@text",
        "chapterUrl": "a@href##\\d+$##https://a.heiyan.com/ajax/chapter/content/$0##",
        "isVip": ".isvip@text",
        "updateTime": "createdate"
      },
      "ruleContent": {
        "content": "$.chapter.htmlContent"
      }
    }
  },
  {
    "id": "src:heiyan.xn--com-qh8e517i.",
    "host": "heiyan.xn--com-qh8e517i.",
    "name": "黑岩小说玄奇.",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "黑岩小说玄奇.",
      "bookSourceUrl": "https://www.heiyan.com玄奇.",
      "searchUrl": "https://search.heiyan.com/web/search?queryString={{key}}&page={{page}}",
      "ruleSearch": {
        "author": "authorname##<[^>]+>",
        "bookList": "data.content[*]",
        "bookUrl": "https://www.heiyan.com/chapter/{{@json:id}}/",
        "coverUrl": "https://b.heiyanimg.com/book/{{@json:id}}.jpg",
        "kind": "sortname",
        "lastChapter": "lastchaptername",
        "name": "name##<[^>]+>"
      },
      "ruleBookInfo": {
        "author": "",
        "coverUrl": "",
        "intro": "pre.note@text",
        "kind": "@css:a:contains(书库)+a@text",
        "lastChapter": "",
        "name": "",
        "tocUrl": ""
      },
      "ruleToc": {
        "chapterList": "li[id^=chapter]",
        "chapterName": "a@text",
        "chapterUrl": "a@href##\\d+$##https://a.heiyan.com/ajax/chapter/content/$0##",
        "isVip": ".isvip@text",
        "updateTime": "createdate"
      },
      "ruleContent": {
        "content": "$.chapter.htmlContent"
      }
    }
  },
  {
    "id": "src:search.heiyan.com",
    "host": "search.heiyan.com",
    "name": "黑岩小说玄奇.",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "黑岩小说玄奇.",
      "bookSourceUrl": "https://search.heiyan.com/",
      "searchUrl": "https://search.heiyan.com/web/search?queryString={{key}}&page={{page}}",
      "ruleSearch": {
        "author": "authorname##<[^>]+>",
        "bookList": "data.content[*]",
        "bookUrl": "https://www.heiyan.com/chapter/{{@json:id}}/",
        "coverUrl": "https://b.heiyanimg.com/book/{{@json:id}}.jpg",
        "kind": "sortname",
        "lastChapter": "lastchaptername",
        "name": "name##<[^>]+>"
      },
      "ruleBookInfo": {
        "author": "",
        "coverUrl": "",
        "intro": "pre.note@text",
        "kind": "@css:a:contains(书库)+a@text",
        "lastChapter": "",
        "name": "",
        "tocUrl": ""
      },
      "ruleToc": {
        "chapterList": "li[id^=chapter]",
        "chapterName": "a@text",
        "chapterUrl": "a@href##\\d+$##https://a.heiyan.com/ajax/chapter/content/$0##",
        "isVip": ".isvip@text",
        "updateTime": "createdate"
      },
      "ruleContent": {
        "content": "$.chapter.htmlContent"
      }
    }
  },
  {
    "id": "src:zhuishushenqi.xn--com-t00e",
    "host": "zhuishushenqi.xn--com-t00e",
    "name": "\udc51 追书神器",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "\udc51 追书神器",
      "bookSourceUrl": "http://www.zhuishushenqi.com停",
      "searchUrl": "https://www.zhuishushenqi.com/search?val={{key}}",
      "ruleSearch": {
        "author": "class.author@tag.span.0@text",
        "bookList": "class.book",
        "bookUrl": "tag.a@href",
        "coverUrl": "tag.img@src",
        "kind": "class.popularity@text##\\|.*",
        "lastChapter": "class.popularity@text##.*\\|",
        "name": "class.name@tag.a.0@text||class.name@tag.span.0@text"
      },
      "ruleBookInfo": {
        "author": "class.sup@tag.a@text",
        "init": "",
        "intro": "class.content intro@text",
        "name": "class.author@text"
      },
      "ruleToc": {
        "chapterList": "class.book-section.2@tag.a",
        "chapterName": "tag.a@text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "class.inner-text@html"
      }
    }
  },
  {
    "id": "src:api.wnreader.com",
    "host": "api.wnreader.com",
    "name": "免费小说1",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "免费小说1",
      "bookSourceUrl": "https://api.wnreader.com/",
      "searchUrl": "/search/book?query={{key}}",
      "ruleSearch": {
        "author": "$.author",
        "bookList": "$.books[*]",
        "bookUrl": "https://api.wnreader.com/intro/{{$._id}}",
        "coverUrl": "$.cover",
        "intro": "$.shortIntro",
        "kind": "$.tags",
        "name": "$.title",
        "wordCount": "$.wordCount"
      },
      "ruleBookInfo": {
        "author": "$.author",
        "coverUrl": "$.cover",
        "intro": "$.longIntro",
        "kind": "$.tags",
        "lastChapter": "$.lastChapter",
        "name": "$.title",
        "tocUrl": "https://api.wnreader.com/mulu/{{$._id}}?view=chapters&https=1",
        "wordCount": "$.wordCount"
      },
      "ruleToc": {
        "chapterList": "$.mixToc.chapters[*]",
        "chapterName": "$.title",
        "chapterUrl": "$.link",
        "updateTime": "$.updated"
      },
      "ruleContent": {
        "content": "$.chapter.body"
      }
    }
  },
  {
    "id": "src:gg.zzxsa.com",
    "host": "gg.zzxsa.com",
    "name": "猪猪小说",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 20,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "猪猪小说",
      "bookSourceUrl": "https://gg.zzxsa.com",
      "searchUrl": "https://gg.zzxsa.com/search/result?query={{key}}&language=zh_cn",
      "ruleSearch": {
        "author": "$.writer",
        "bookList": "$.books[*]",
        "bookUrl": "https://gg.zzxsa.com/bookintro/{{$._id}}?language=zh_cn",
        "checkKeyWord": "寻飞",
        "coverUrl": "$.cover",
        "intro": "$.bookJs",
        "kind": "$.tags",
        "name": "$.bookName",
        "wordCount": "$.wordNum"
      },
      "ruleBookInfo": {
        "author": "$.writer",
        "coverUrl": "$.cover",
        "init": "$.data",
        "intro": "$.bookJs",
        "kind": "$.tags",
        "lastChapter": "$.chapterLast",
        "name": "$.bookName@put:{xid:x_id}",
        "tocUrl": "https://gg.zzxsa.com/chapters/{{$._id}}?view=chapters&appName=com.zhuxshah.mszlhdgwa&https=1&language=zh_cn",
        "wordCount": "$.wordNum"
      },
      "ruleToc": {
        "chapterList": "$.data.chapters",
        "chapterName": "$.tit",
        "chapterUrl": "https://xs.zzxsa.com/read/@get:{xid}/{{$.num}}?app_name=com.zhuxshah.mszlhdgwa&app_vn=2.7&dev_id=89b2628c-292f-32c6-b512-8ef3cbe58315&ts={{Date.now()}}&app_vc=20227&token=030590f5f9f4b2ab0879ea5cda0670a2"
      },
      "ruleContent": {
        "content": "$.chapter.body"
      }
    }
  },
  {
    "id": "src:ciweimao.com",
    "host": "ciweimao.com",
    "name": "刺猬猫备",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 10,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "刺猬猫备",
      "bookSourceUrl": "http://www.ciweimao.com",
      "searchUrl": "https://www.ciweimao.com/get-search-book-list/{{key}}/1",
      "ruleSearch": {
        "author": "class.cnt.0@tag.p.1@tag.a.0@text",
        "bookList": "class.rank-book-list@tag.li",
        "bookUrl": "class.cnt.0@class.tit.0@tag.a.0@href",
        "coverUrl": "tag.img.0@src",
        "lastChapter": "class.cnt.0@tag.p.2@text##.*/",
        "name": "class.cnt.0@class.tit.0@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "class.book-title.0@tag.span.0@tag.a.0@text",
        "coverUrl": "tag.img.0@src",
        "intro": "class.book-desc.0@text",
        "name": "tag.h1.0@text",
        "tocUrl": "class.btn-more ly-fr@herf"
      },
      "ruleToc": {
        "chapterList": "class.book-chapter-list@tag.a",
        "chapterName": "text",
        "chapterUrl": "href"
      },
      "ruleContent": {
        "content": "id.J_BookRead@textNodes||class.chapter@textNodes"
      }
    }
  },
  {
    "id": "src:shubl.com",
    "host": "shubl.com",
    "name": "书耽中文",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 1,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "书耽中文",
      "bookSourceUrl": "http://m.shubl.com",
      "searchUrl": "/index/search_book?key={{key}}",
      "ruleSearch": {
        "author": "class.author@text",
        "bookList": "class.book-list@tag.li",
        "bookUrl": "tag.a@href",
        "coverUrl": "class.lazyload@data-original",
        "intro": "class.summaries@text",
        "name": "class.title@text"
      },
      "ruleBookInfo": {
        "author": "class.author@tag.a.0@text##\\|.*",
        "coverUrl": "id.book_info@tag.img@data-original",
        "intro": "class.text-muted J_DescContent@text",
        "kind": "class.J_Tag btn btn-mini btn-outline-primary@text",
        "name": "class.info@tag.a.0@text",
        "tocUrl": "class.container.1@tag.a@href",
        "wordCount": "class.numbers@tag.span.0@text"
      },
      "ruleToc": {
        "chapterList": "class.list@tag.li",
        "chapterName": "tag.a@class.chapter-title@text",
        "chapterUrl": "tag.a@href##$##,{\"webView\":true}"
      },
      "ruleContent": {
        "content": "id.J_BookRead@html",
        "imageStyle": "0"
      }
    }
  },
  {
    "id": "src:jianbiaoku.com",
    "host": "jianbiaoku.com",
    "name": "建标库书",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 5,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "建标库书",
      "bookSourceUrl": "http://m.jianbiaoku.com",
      "searchUrl": "http://m.jianbiaoku.com/content/index?&searchType=1&key={{key}}&categoryId=115&areaId=0&catalogId=0",
      "ruleSearch": {
        "bookList": "class.list@tag.li",
        "bookUrl": "class.title@tag.a@href",
        "intro": "class.content@text",
        "name": "class.title@text"
      },
      "ruleBookInfo": {
        "name": "class.title@text",
        "tocUrl": "class.title@tag.a@href"
      },
      "ruleToc": {
        "chapterList": "class.list@tag.li",
        "chapterName": "class.chapter@tag.span@tag.a@tag.b@text",
        "chapterUrl": "class.chapter@tag.span@tag.a@href"
      },
      "ruleContent": {
        "content": "class.content@html",
        "nextContentUrl": "class.links@tag.li.2",
        "replaceRegex": ""
      }
    }
  },
  {
    "id": "src:bbxxxx.com",
    "host": "bbxxxx.com",
    "name": "BB成人小说",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 10,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "BB成人小说",
      "bookSourceUrl": "https://bbxxxx.com",
      "searchUrl": "/search/?q={{key}}&page={{page}}",
      "ruleSearch": {
        "author": "class.meta@text",
        "bookList": "class.novel-item",
        "bookUrl": "class.info@tag.a@href",
        "checkKeyWord": "我的",
        "coverUrl": "tag.a@img@data-src",
        "intro": "class.desc@text",
        "name": "class.info@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "tag.p.0@text",
        "coverUrl": "class.cover@tag.img@src",
        "intro": "class.desc@text",
        "kind": "tag.p.2@text",
        "lastChapter": "class.novel-list@a.-1@text",
        "name": "tag.h1@text"
      },
      "ruleToc": {
        "chapterList": "class.novel-list@a",
        "chapterName": "a@text",
        "chapterUrl": "a@href"
      },
      "ruleContent": {
        "content": "class.article@tag.p@html"
      }
    }
  },
  {
    "id": "src:shubl.xn--com-s18dl72r",
    "host": "shubl.xn--com-s18dl72r",
    "name": "书耽中文",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 1,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "书耽中文",
      "bookSourceUrl": "http://m.shubl.com",
      "searchUrl": "/index/search_book?key={{key}}",
      "ruleSearch": {
        "author": "class.author@text",
        "bookList": "class.book-list@tag.li",
        "bookUrl": "tag.a@href",
        "coverUrl": "class.lazyload@data-original",
        "intro": "class.summaries@text",
        "name": "class.title@text"
      },
      "ruleBookInfo": {
        "author": "class.author@tag.a.0@text##\\|.*",
        "coverUrl": "id.book_info@tag.img@data-original",
        "intro": "class.text-muted J_DescContent@text",
        "kind": "class.J_Tag btn btn-mini btn-outline-primary@text",
        "name": "class.info@tag.a.0@text",
        "tocUrl": "class.container.1@tag.a@href",
        "wordCount": "class.numbers@tag.span.0@text"
      },
      "ruleToc": {
        "chapterList": "class.list@tag.li",
        "chapterName": "tag.a@class.chapter-title@text",
        "chapterUrl": "tag.a@href##$##,{\"webView\":true}"
      },
      "ruleContent": {
        "content": "id.J_BookRead@html",
        "imageStyle": "0"
      }
    }
  },
  {
    "id": "src:b5200.net-",
    "host": "b5200.net-",
    "name": "🧾笔趣阁",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 49,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "🧾笔趣阁",
      "bookSourceUrl": "http://www.b5200.net-By Dark",
      "searchUrl": "http://www.b5200.net/modules/article/search.php?searchkey={{key}}",
      "ruleSearch": {
        "author": "class.odd.1@text",
        "bookList": "class.grid@tag.tr",
        "bookUrl": "class.odd.0@tag.a.0@href",
        "lastChapter": "class.even.0@tag.a.0@text",
        "name": "class.odd.0@tag.a.0@text"
      },
      "ruleBookInfo": {
        "coverUrl": "id.fmimg.0@tag.img.0@src",
        "intro": "id.intro.0@tag.p.0@text"
      },
      "ruleToc": {
        "chapterList": "class.box_con@tag.dd!0:1:2:3:4:5:6:7:8",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "id.content@tag.p@text"
      }
    }
  },
  {
    "id": "src:biquge78.cc",
    "host": "biquge78.cc",
    "name": "笔趣阁#25",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 12,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁#25",
      "bookSourceUrl": "https://www.biquge78.cc",
      "searchUrl": "{{cookie.removeCookie(source.getKey())}}/search/,{\n\"method\": \"POST\",\n  \"body\": \"searchkey={{key}}\"\n}",
      "ruleSearch": {
        "author": "div.author.0@text",
        "bookList": "div.bookbox",
        "bookUrl": "a.del_but@href",
        "checkKeyWord": "借剑",
        "intro": "div.update@text",
        "lastChapter": "div.cat@text",
        "name": "h4.bookname@text"
      },
      "ruleBookInfo": {
        "author": "p.booktag@a@text",
        "intro": "p.bookintro@text",
        "kind": "ol.breadcrumb@li.1@text",
        "lastChapter": "a.bookchapter@text",
        "name": "h1.booktitle@text",
        "tocUrl": "div.list-chapterAll@dd@a@href",
        "wordCount": "p.booktag@span.0@text"
      },
      "ruleToc": {
        "chapterList": "#list-chapterAll@dd",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href",
        "preUpdateJs": ""
      },
      "ruleContent": {
        "content": "class.readcontent@tag.p@html",
        "nextContentUrl": "id.linkNext@href"
      }
    }
  },
  {
    "id": "src:cn.bzmanga.com",
    "host": "cn.bzmanga.com",
    "name": "包子漫画（优+）",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 6,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "包子漫画（优+）",
      "bookSourceUrl": "https://cn.bzmanga.com",
      "searchUrl": "/search?q={{key}}",
      "ruleSearch": {
        "author": "class.tags@text",
        "bookList": "class.comics-card",
        "bookUrl": "tag.a@href",
        "checkKeyWord": "非人哉",
        "coverUrl": "tag.amp-img.0@src##.w=.*##",
        "kind": "class.tabs cls@text",
        "name": "class.comics-card__title@text"
      },
      "ruleBookInfo": {
        "author": "class.comics-detail__author@text",
        "coverUrl": "tag.amp-img.0@src##.w=.*##",
        "intro": "class.comics-detail__desc@text",
        "kind": "class.tag-list@text## ##,",
        "lastChapter": "class.supporting-text@tag.a@text",
        "name": "class.comics-detail__title@text",
        "tocUrl": "class.comics-chapters@tag.span@href"
      },
      "ruleToc": {
        "chapterList": "class.pure-g[3,4]@class.comics-chapters__item||class.pure-g.2@class.comics-chapters__item[-1:0]",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href##.*comic_id=(.*?)&.*chapter_slot=(.*)##https://cn.dzmanga.com/comic/chapter/$1/0_$2.html",
        "preUpdateJs": "book.canUpdate=false"
      },
      "ruleContent": {
        "content": "class.comic-contain@img@html##cdn##mh",
        "nextContentUrl": "class.next_chapter@text.下一页@href"
      }
    }
  },
  {
    "id": "src:drmh3.com",
    "host": "drmh3.com",
    "name": "\udfa8大人漫画",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 1,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "\udfa8大人漫画",
      "bookSourceUrl": "https://drmh3.com/",
      "searchUrl": "comics-searching/{{key}}/page/{{page}}",
      "ruleSearch": {
        "bookList": "class.row@tag.li",
        "bookUrl": "tag.a.1@href",
        "checkKeyWord": "洞洞杂货店",
        "coverUrl": "tag.a.0@data-original",
        "intro": "tag.div.-1@text",
        "name": "tag.a.1@text"
      },
      "ruleBookInfo": {
        "author": "class.hl-full-box clearfix@class.clearfix.0@class.hl-col-xs-12.3@text##作者：",
        "intro": "class.hl-full-box clearfix.0@class.clearfix.0@tag.li.5@text",
        "kind": "{{@@class.hl-data-xs hl-text-muted@class.hl-data-xs hl-text-muted@a.1@text}},{{@@class.hl-score-nums hl-text-subs.0@text}}分",
        "wordCount": "class.hl-data-xs hl-text-muted@class.hl-data-xs hl-text-muted@a.0@text"
      },
      "ruleToc": {
        "chapterList": "id.hl-plays-list@tag.a",
        "chapterName": "@title",
        "chapterUrl": "@href"
      },
      "ruleContent": {
        "content": "class.container@tag.center.3@html",
        "imageStyle": "full"
      }
    }
  },
  {
    "id": "src:bqg6.xyz",
    "host": "bqg6.xyz",
    "name": "笔趣阁80",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 19,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁80",
      "bookSourceUrl": "https://m.bqg6.xyz",
      "searchUrl": "/modules/article/waps.php?keyword={{key}}",
      "ruleSearch": {
        "author": "tag.a.2@text",
        "bookList": "class.cover@tag.p",
        "bookUrl": "tag.a.1@href",
        "kind": "tag.a.0@text##\\[|\\]",
        "lastChapter": "class.even.0@tag.a.0@text",
        "name": "tag.a.1@text"
      },
      "ruleBookInfo": {
        "author": "class.block_txt2@tag.a.2@text",
        "coverUrl": "class.block_img2@tag.img@src",
        "intro": "class.intro_info@text",
        "kind": "class.block_txt2@tag.a.3@text",
        "lastChapter": "class.block_txt2@tag.a.4@text",
        "name": "class.block_txt2@tag.a.1@text",
        "tocUrl": "text.查看目录@href"
      },
      "ruleToc": {
        "chapterList": "-class.chapter@tag.li",
        "chapterName": "tag.a@text",
        "chapterUrl": "tag.a@href",
        "nextTocUrl": "text.下一页@href"
      },
      "ruleContent": {
        "content": "div.text@html"
      }
    }
  },
  {
    "id": "src:kxmanhua.com",
    "host": "kxmanhua.com",
    "name": "\udfa8开心看漫画",
    "group": "社区候选",
    "enabled": true,
    "status": "partial",
    "stats": {
      "search": 1,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "\udfa8开心看漫画",
      "bookSourceUrl": "https://kxmanhua.com",
      "searchUrl": "https://kxmanhua.com/manga/search?keyword={{key}}&page={{page}}",
      "ruleSearch": {
        "bookList": "class.product__item",
        "bookUrl": "class.product__item__text@tag.h6@tag.a@href##^##https://kxmanhua.com",
        "checkKeyWord": "爱",
        "coverUrl": "class.product__item__pic@data-setbg",
        "kind": "class.epgreen@text||class.ep@text",
        "name": "class.product__item__text@tag.h6@tag.a@text"
      },
      "ruleBookInfo": {
        "author": "class.anime__details__title@tag.span.0@text##作者：\\s*##",
        "coverUrl": "class.anime__details__pic@data-setbg",
        "intro": "class.anime__details__text@tag.p.1@text",
        "kind": "class.anime__details__widget@tag.li.0@tag.a@text",
        "name": "class.anime__details__title@tag.h3@text"
      },
      "ruleToc": {
        "chapterList": "-class.chapter_list@tag.a",
        "chapterName": "@text",
        "chapterUrl": "@href##^##https://kxmanhua.com"
      },
      "ruleContent": {
        "content": "class.blog__details__content@tag.img@html\n",
        "imageStyle": "FULL",
        "title": "class.view-fix-top-bar-title@text"
      }
    }
  },
  {
    "id": "src:ubook.reader.qq.com",
    "host": "ubook.reader.qq.com",
    "name": "QQ阅读",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "QQ阅读",
      "bookSourceUrl": "https://ubook.reader.qq.com/?g_f=4000001",
      "searchUrl": "https://book.qq.com/book-search/{{key}}",
      "ruleSearch": {
        "author": ".other@a.0@text",
        "bookList": ".result-item",
        "bookUrl": "a.0@href",
        "checkKeyWord": "深空彼岸",
        "coverUrl": ".result-item@a.0@href##(\\d+)(...)##https://wfqqreader-1252317822.image.myqcloud.com/cover/$2/$1$2/t5_$1$2.jpg###",
        "intro": ".intro@text",
        "kind": ".other@a.1@text&&.other@span.0@text##\\·",
        "name": "a.0@title",
        "wordCount": ".other@span.1@text##\\·"
      },
      "ruleBookInfo": {
        "author": ".book-title-wrap@a.0@text",
        "coverUrl": ".book-wrap@tag.a.1@tag.img@src",
        "intro": ".book-info@div.5@html",
        "kind": "a.tag@text&&.update-time@text##.*：",
        "lastChapter": ".book-last-chapter@a.0@text",
        "name": ".book-info@h1.0@text",
        "tocUrl": "text.目录@href"
      },
      "ruleToc": {
        "chapterList": ".book-dir.1@li",
        "chapterName": "span@text##更新时间.*",
        "chapterUrl": "a@href",
        "isVip": ".list@.lock@html"
      },
      "ruleContent": {
        "content": "id.article@p@html"
      }
    }
  },
  {
    "id": "src:wap.biqige.info",
    "host": "wap.biqige.info",
    "name": "笔趣阁22",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁22",
      "bookSourceUrl": "http://wap.biqige.info",
      "searchUrl": "/s.php,{\n\t\"charset\":\"gbk\",\n\t\"method\":\"post\",\n\t\"body\":\"s={{key}}&type=articlename\"\n\t}",
      "ruleSearch": {
        "author": "a.2@text",
        "bookList": ".search_list",
        "bookUrl": "a.0@href",
        "checkKeyWord": "",
        "kind": "a.1@text",
        "name": "a.0@text"
      },
      "ruleBookInfo": {
        "author": ".tab@p.0@text##作者：",
        "coverUrl": ".tu@img@data-original",
        "init": "",
        "intro": ".jj@p@text",
        "kind": ".tab@p.1:2:3@text##类别：|状态：|更新：",
        "lastChapter": ".tab@p.4@a@text",
        "name": ".catalog1@h1@text",
        "tocUrl": ""
      },
      "ruleToc": {
        "chapterList": "ul[class=\"p2\"]@li@a",
        "chapterName": "text",
        "chapterUrl": "href",
        "nextTocUrl": "option@value"
      },
      "ruleContent": {
        "content": "id.novelcontent@textNodes##\\（本章未完，请翻页\\） ",
        "nextContentUrl": "text.下一页@href"
      }
    }
  },
  {
    "id": "src:biqun.cc",
    "host": "biqun.cc",
    "name": "笔趣阁37",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁37",
      "bookSourceUrl": "http://www.biqun.cc",
      "searchUrl": "http://www.biqun.cc/search/result.html?searchkey={{key}}",
      "ruleSearch": {
        "author": "span:nth-child(2) > a@text",
        "bookList": "li",
        "bookUrl": ".novelname@href",
        "coverUrl": "img@src",
        "intro": ".intro@text",
        "lastChapter": ".last > a@text",
        "name": ".novelname@text"
      },
      "ruleBookInfo": {
        "author": ".novelinfo-l li:nth-child(1) > a@text",
        "coverUrl": ".novelinfo-r > img@src",
        "intro": "p@text",
        "kind": ".novelinfo-l li:nth-child(2) > a@text",
        "lastChapter": ".novelinfo-l li:nth-child(6) > a@text",
        "name": "h1@text",
        "tocUrl": ".dirlist@href",
        "wordCount": "li.20:21:22@text"
      },
      "ruleToc": {
        "chapterList": ".dirlist > li",
        "chapterName": "a@text",
        "chapterUrl": "a@href"
      },
      "ruleContent": {
        "content": "p@text"
      }
    }
  },
  {
    "id": "src:123bqg.cc",
    "host": "123bqg.cc",
    "name": "笔趣阁111",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁111",
      "bookSourceUrl": "https://www.123bqg.cc",
      "searchUrl": "https://www.123bqg.cc/modules/article/search.php?searchkey={{key}}&searchtype=articlename&page={{page}}",
      "ruleSearch": {
        "author": "span.1@text",
        "bookList": "#hism",
        "bookUrl": "a.1@href",
        "checkKeyWord": "剑来",
        "coverUrl": "img@_src",
        "intro": "p.0@text##本站提示：.*",
        "kind": "span.0@text",
        "lastChapter": "a.-1@text",
        "name": "h3@text"
      },
      "ruleBookInfo": {
        "author": "[property$=author]@content",
        "coverUrl": "[property$=image]@content",
        "intro": "[property$=description]@content##本站提示：.*",
        "kind": "[property~=category|status|update_time]@content",
        "lastChapter": "[property$=latest_chapter_name]@content",
        "name": "[property$=book_name]@content",
        "wordCount": "class.mr15 ttc hisp.-1@span@text##字"
      },
      "ruleToc": {
        "chapterList": "#chapterList@li",
        "chapterName": "span@text",
        "chapterUrl": "tag.a@href"
      },
      "ruleContent": {
        "content": "#TextContent@html"
      }
    }
  },
  {
    "id": "src:biqugem.cc",
    "host": "biqugem.cc",
    "name": "笔趣阁32",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁32",
      "bookSourceUrl": "http://www.biqugem.cc",
      "searchUrl": "http://www.biqugem.cc/search/result.html?searchkey={{key}}",
      "ruleSearch": {
        "author": "span:nth-child(2) > a@text",
        "bookList": "li",
        "bookUrl": ".novelname@href",
        "coverUrl": "img@src",
        "intro": ".intro@text",
        "kind": "",
        "lastChapter": ".last > a@text",
        "name": ".novelname@text"
      },
      "ruleBookInfo": {
        "author": ".novelinfo-l li:nth-child(1) > a@text",
        "coverUrl": ".novelinfo-r > img@src",
        "intro": "p@text",
        "kind": ".novelinfo-l li:nth-child(2) > a@text",
        "lastChapter": ".novelinfo-l li:nth-child(6) > a@text",
        "name": "h1@text",
        "tocUrl": ".dirlist@href"
      },
      "ruleToc": {
        "chapterList": ".dirlist > li",
        "chapterName": "a@text",
        "chapterUrl": "a@href"
      },
      "ruleContent": {
        "content": "p@text"
      }
    }
  },
  {
    "id": "src:qbiqus.com",
    "host": "qbiqus.com",
    "name": "笔趣阁92",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁92",
      "bookSourceUrl": "https://m.qbiqus.com",
      "searchUrl": "/s.php?,{\n  \"body\": \"type=author&s={{key}}\",\n  \"charset\": \"GBK\",\n  \"method\": \"POST\"\n}",
      "ruleSearch": {
        "author": "p.line@a.-1@text",
        "bookList": "p.line",
        "bookUrl": ".blue@href",
        "name": ".blue@text"
      },
      "ruleBookInfo": {
        "author": "a.9@text",
        "coverUrl": "img@onerror",
        "intro": ".intro_info@text",
        "kind": "a.10@text",
        "lastChapter": "a.11@text",
        "name": "h2@tag.a@text",
        "tocUrl": "text.开始阅读@href"
      },
      "ruleToc": {
        "chapterList": "ul.chapter@li",
        "chapterName": "a@text",
        "chapterUrl": "a@href",
        "nextTocUrl": "text.下一页@href"
      },
      "ruleContent": {
        "content": "id.nr1@html",
        "nextContentUrl": ""
      }
    }
  },
  {
    "id": "src:bqgcn.com",
    "host": "bqgcn.com",
    "name": "笔趣阁10",
    "group": "社区未验证",
    "enabled": false,
    "status": "unknown",
    "stats": {
      "search": 0,
      "chapters": 0,
      "contentLen": 0
    },
    "spec": {
      "bookSourceName": "笔趣阁10",
      "bookSourceUrl": "http://m.bqgcn.com/",
      "searchUrl": "http://m.bqgcn.com/search,{\n  \"body\": \"_token=o5ZzhccItnlfVpT6FhpEDu2J67G9O3x4pOSqHLFU&kw={{key}}&submit=\",\n  \"method\": \"POST\"\n}",
      "ruleSearch": {
        "author": ".s3@text",
        "bookList": "dl > li",
        "bookUrl": ".s2@a@href",
        "coverUrl": ".s2@a@href##.+\\D((\\d+)\\d{3})\\D##http://img.bqgcn.com/$2/$1/$1s.jpg###",
        "kind": ".s1@text##\\[|\\]",
        "name": ".s2@text"
      },
      "ruleBookInfo": {
        "coverUrl": ".block_img2@img@src",
        "intro": ".intro_info@text##最新章节推荐.*",
        "kind": "class.block_txt2@p.-2@text&&class.block_txt2@p.-3@text&&class.block_txt2@p.-4@a@text##状态：|更新：",
        "lastChapter": "class.block_txt2@p.-1@a@text",
        "tocUrl": ""
      },
      "ruleToc": {
        "chapterList": ".chapter li a",
        "chapterName": "text",
        "chapterUrl": "href",
        "nextTocUrl": "option@value"
      },
      "ruleContent": {
        "content": "#nr1@html",
        "nextContentUrl": "##next_page_ye=\"http\\:\\/\\/m\\.bqgcn\\.com\\/(.*)\\.html\\?page\\=\\_(.*)\";##http://m.bqgcn.com/$1.html?page=$2###",
        "replaceRegex": "##本章未完，.*|《.*》,牢记网址.*"
      }
    }
  }
];
