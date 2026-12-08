import en from "./en.json";
import mr from "./mr.json";

export const dictionaries = { en, mr };

export function getTranslator(lang) {
  const dict = dictionaries[lang] || dictionaries.en;
  return (path) => {
    const parts = path.split(".");
    let cur = dict;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        return path;
      }
    }
    return cur;
  };
}

export function pickLang(bilingualObj, lang) {
  if (!bilingualObj) return "";
  if (typeof bilingualObj === "string") return bilingualObj;
  return bilingualObj[lang] || bilingualObj.en || "";
}
