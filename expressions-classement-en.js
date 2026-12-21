'use strict';
/* Classement des 365 expressions de la méthode, pour les filtres de la rubrique (21 décembre 2026, demande de CilMac).
   Fait à la main pour ce carnet ; methode_anglais_expressions.json n'est pas modifié.
   Chaque expression a un seul thème et un seul type. Les nombres sont ceux des identifiants : 26 = expr-026, 45-48 = de 45 à 48. */
const ExpressionClasses=(()=>{
  const themes=[
    ["politesse","Saluer et remercier","65 79 83 97 107 135 142 145 153 162-163 168-169 173 221 229 270 286 304 308-309 311 339 341-342 345 352-353 363 365"],
    ["demander","Demander et proposer","22 72 86 94-95 159 167 170-172 174-175 181-182 205 306 343-344 346-348 350-351 354 357-358"],
    ["reagir","Réagir","18 80 96 98 143-144 146 166 177-180 184 193 203 222 225-226 232-235 237 241-242 262 272 274 290 307 312-313 328 335 340 360-362 364"],
    ["contact","Téléphone et nouvelles","85 123 129-130 132 196 198 204 210 214 247 253 301 318 325 359"],
    ["sentiments","Sentiments et relations","6 13 32 41 43 45-46 51-52 54 57 62-63 73-74 82 101 108 110 125 207 212 249 267 287-288"],
    ["maison","À la maison","33 77 88 90 93 121 127 140 185 201 219 223 293 303"],
    ["manger","Manger et boire","2 7 49 60 111 128 137 155 243 292"],
    ["sante","Santé et forme","26 56 58 64 89 120 141 154 161 209 238 333"],
    ["travail","Travail et études","23 36 55 102 149 151 165 176 194 202 208 244 264 266 283 285 291 302 355"],
    ["argent","Achats et argent","76 78 87 91 138 265 295 297"],
    ["trajets","Se déplacer, se repérer","21 37 68-69 71 75 81 99-100 109 124 131 133 227 240 245 250 252 254 263 279-280 282 284 305 331-332"],
    ["loisirs","Loisirs et voyages","59 66 92 104 118 134 139 152 156 164 217 220 231 246 251 268 294 296 330"],
    ["pratique","Vie pratique et société","67 119 150 160 260-261 273 275 338"],
    ["temps","Le temps et les dates","5 11 17 28-30 34 38-40 50 53 105 112-113 115-117 122 148 158 189-192 195 199-200 228 230 239 256 277-278 281 299 316-317 320 323 326 334 337"],
    ["quantite","Quantités et comparaisons","1 3-4 8-10 12 14 19 24-25 35 106 236 257-258 271 289 315 319 321 327 329"],
    ["lier","Relier ses idées","15-16 20 27 31 70 103 114 183 186-188 224 248 255 276 310 314 349 356"],
    ["verbes","Autres tournures utiles","42 44 47-48 61 84 126 136 147 157 197 206 211 213 215-216 218 259 269 298 300 322 324 336"]
  ];
  const types=[
    ["phrase","Phrases toutes faites","18 22 65 72 79-81 83 85-86 94-98 107 129 135 142-146 153 159 162-163 166-169 171 173 177-182 184 193 203 205 210 221-222 225-226 229 232-235 237 241-242 262 270 272 274 286 290 304 306-309 311-313 325-326 328 335 339-345 347-348 350-354 357-358 360-365"],
    ["verbe","Tournures avec un verbe","41-64 68 73-74 84 88-93 102 104 108 110 120-127 130-134 136-141 147 152 154-158 192 196-198 201 204 206-209 211-220 223 238 265 268 287 295 298 300-303 305 322 324 334 336-337 355"],
    ["nom","Noms composés","23 40 66-67 69 75-78 82 87 99-100 111 119 128 149-151 160-161 164-165 176 194 202 231 266-267 273 275 277 280 282-285 288 291-294 296-297 330-332 338 359"],
    ["mots","Petits mots et locutions","1-17 19-21 24-39 70-71 101 103 105-106 109 112-118 148 170 172 174-175 183 185-191 195 199-200 224 227-228 230 236 239-240 243-261 263-264 269 271 276 278-279 281 289 299 310 314-321 323 327 329 333 346 349 356"]
  ];
  const index=list=>{
    const map=new Map();
    for(const [key,,numbers] of list)for(const part of numbers.split(' ')){
      const [from,to=from]=part.split('-').map(Number);
      for(let n=from;n<=to;n++)map.set(`expr-${String(n).padStart(3,'0')}`,key);
    }
    return map;
  };
  const byTheme=index(themes),byType=index(types);
  return {themes,types,theme:id=>byTheme.get(id)||'',type:id=>byType.get(id)||''};
})();
