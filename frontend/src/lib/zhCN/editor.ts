import { config } from 'ace-builds';
import 'ace-builds/src-noconflict/ext-searchbox';

config.setMessages({
  $id: 'zh-CN',
  'search-box.find.placeholder': '查找',
  'search-box.replace.placeholder': '替换为',
  'search-box.find-all.text': '全部',
  'search-box.replace-next.text': '替换',
  'search-box.replace-all.text': '全部',
  'search-box.toggle-replace.title': '切换替换模式',
  'search-box.toggle-regexp.title': '正则表达式',
  'search-box.toggle-case.title': '区分大小写',
  'search-box.toggle-whole-word.title': '全词匹配',
  'search-box.toggle-in-selection.title': '在选区中查找',
  'search-box.search-counter': '$0 / $1',
});
