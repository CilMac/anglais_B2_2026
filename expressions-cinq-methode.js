/* Cinq à la fois, expressions de la méthode (28 décembre 2026, demande de CilMac). La méthode n'est pas modifiée.
   mots : pour expr-001 à expr-365, dans l'ordre, le mot caché dans la phrase de la leçon (sa dernière apparition).
   voisines : numéros d'expressions trop proches pour être proposées ensemble ; celles qui ont une traduction commune sont écartées d'office. */
const CinqMethode = {
  mots: `bit bite couple few fortnight mine glass good kind little while lots sieve pair above After day right sorts same way Anyone form as ever fiddle long soon possible usual
well ease home last least school bottom moment weekend holidays old able born bound careful dying going good hungry hurry interested keen late lucky off diet right sick spoilt starving
supposed tired used well Bear breakfast birth breaking built-up way train help stand wait park desk heating charity Cheers Come way sense Congratulations do speak tell card do world doing
shopping sights washing-up happen mind bother mention worry licence driving each living either ourselves since single Excuse fell far feel chips ages donkey's example years now time booked election worse
changed dark touch lost married awful bed tonic love bell lift ring way abroad ahead drain drink shopping swimming bed hospital evening heavens idea morning Guess better half halls hard
hard great seat throat breakfast fun got just idea care health Help Here high higher Hold about How doing come go far kind long many resources care mind why idea
like rather not afraid bed fact short case beginning end time take deal interview just touch looking hold night month table lecture see know Let's look straight lose weight love
making fuss mistakes make made do plans sure bed most home too move nor Neither mind next week nice after club harm problem sweat way all for wink yet nowhere
course dear stomach business foot holiday line condition own way television corner phone right whole times so something loud date order question there part-time for rise quiet bet sailing meet
plenty Poor post practice Minister provided public quarter quite station now rush assistants belt secondary later slipped smart-aleck much what worker soft spare spare spend homes stock Stop away gamble
message sabbatical shower care take Tell heavens Thank same Thanks very sounds right why buy big before knew opposite other same There days think speaking flies tons late much trap
jams lights weather used minute wants waste forecast Welcome What about up do mean do sort going like more matter wrong name from don't home Worst like mind Wrong never
know kidding shouldn't win welcome`.split(/\s+/),
  voisines: `1 4 10|3 4|12 271 289 327|20 309|38 195 281 323|28 29|40 277|80 135|72 343|96 98 226 233 234 97|177 178|112 113 115|130 132 214|91 138|65 166 335|167 205 354|168 169 341 342|323 342|172 174 175|179 18 144|186 190 16 255 189|193 364|129 210|222 225|199 320 317|109 240 279|281 299|308 309 310 311|313 314 57 241 18|289 329|344 347 350 351|95 178 181 357 358 182|142 145|144 312|143 242 307 272|49 60|53 328|58 64 333 154|63 334|71 305|46 74 110|86 94 159 180|104 152 156|123 196|127 140 185|141 161 160|9 19 346|162 221|244 246|71 245|8 35 257|252 254 263|264 294|27 248 276|292 137|295 337|268 300|339 365|24 25 31|51 52|235 237 262|79 83|34 191|149 202 80|117 256 230|15 349 356|293 294|319 321|103 224|229 270|97 173 363 311|163 153 81|84 74|47 74|59 42|68 284|99 100 97|61 44|360 361|120 64|122 282|187 186|50 53|11 174 192|192 172 174|133 81|105 28|250 197|265 268|290 235|318 317|208 209|211 217 218|126 136|13 287|106 107|148 278|5 148|39 40`.split('|').map(g => g.split(' ').map(n => `expr-${n.padStart(3, '0')}`))
};
