# Códigos de Retorno de Execução

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 206. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Códigos de 001 a 199

001 - Nenhum registro encontrado Para a chave de pesquisa não foi recuperado nenhum registro.

003 - Existem mais registros/ocorrências do que o previsto para a consulta. Para cada transação existe um limite de ocorrências pré-determinado, não tendo sido possível recuperar todas as ocorrências.

041 - Veículo não cadastrado na BIN A chave de acesso informada não foi encontrada no cadastro de veículos.

085 - Não foi possível conexão com a UF de destino Não foi possível realizar uma transação com sucesso com a UF de destino.

151 - Órgão autuador inválido/não informado Campo obrigatório. Deve ser númerico e maior que zero.

152 - Órgão autuador não cadastrado O órgão autuador deve estar cadastrado na Tabela de Órgãos Autuadores.

153 - Número do auto de infração não informado Campo obrigatório.

154 - Código de infração inválido/não informado Campo obrigatório. Deve ser númerico e maior que zero.

155 - Código de infração não cadastrado O código de infração informado deve estar cadastrado na Tabela de Infrações.

156 - UF do órgão autuador inválida/não informada Campo obrigatório e UF deve pertencer a Tabela de UFs.

157 - UF origem da transação diferente da UF do órgão autuador A UF origem da transação deve ser a UF do órgão autuador.

158 - Dados do AIT diferem dos dados já informados Quando ocorre mais de uma infração num mesmo auto, os dados do AIT devem ser os mesmos para todas as infrações. O AIT é identificado pelo órgão autuador e número do auto de infração. Dados do AIT: placa do veículo, código do país, UF de emplacamento informada, indicador de assinatura no auto, modelo da CNH do condutor, número de registro da CNH do condutor, UF de expedição da CNH do condutor, local de ocorrência da infração, data da infração, hora da infração, código do município da infração e tipo do auto.

159 - Placa inválida/não informada A placa é uma informação obrigatória. Deve ser alinhada à esquerda. Para veículos nacionais, deve ser informada no seguinte formato: AAANNNN;

160 - Infração já cadastrada A infração identificada pelo código do órgão autuador, número do auto de infração e código da infração já está cadastrada na BINIT. Não será criticado quando o tipo de condicionalidade da transação for 2, retornando os dados da infração na BINIT para o órgão autuador no lay-out do RT02.

161 - UF de jurisdição do veículo autuado igual a UF do órgão autuador A UF de jurisdição do veículo deve ser diferente da UF do órgão autuador. O RENAINF só está registrando infrações interestaduais. As transações de repasse só registram valores arrecadados pela UF de jurisdição do veículo e repassados ao órgão autuador de outra UF.

162 - Veículo não cadastrado na UF indicada pela BIN O veículo não foi encontrado na UF de emplacamento indicado no cadastro de veículos do Sistema RENAVAM

163 - Código do país do veículo autuado inválido Quando informado, o código do país deve estar no formato NN.

164 - Código do país do veículo autuado não cadastrado Código do país deve pertencer a Tabela de Países definida pelo CONTRAN (Resolução n.01/98 de 23/01/1998)

165 - Indicador de assinatura no auto de infração inválido Quando informado o indicador de assinatura deve ser numérico e conter um dos seguintes valores:

- 1 – Assinado

- 2 – Não assinado

166 - Modelo da CNH do condutor inválido Quando informado este campo deve ser numérico e conter um valor válido.

167 - Número de registro da CNH do condutor inválido Quando informado este campo deve ser numérico e maior que zero.

168 - UF de expedição da CNH do condutor inválida UF de expedição da CNH deve pertencer a Tabela de UFs.

169 - Local da infração não informado Campo obrigatório.

170 - Data da infração inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual a data corrente.

171 - Hora da infração inválida/não informada Campo obrigatório, deve ser numérico no formato HHMM

172 - Código do município de infração inválido/não informado Campo obrigatório, deve ser numérico, maior que zero.

173 - Código do município de infração não cadastrado Deve pertencer a Tabela TOM.

174 - UF do município da infração diferente da UF do órgão autuador UF do município da infração deve ser igual a UF do órgão autuador.

175 - Indicador do tipo de AIT inválido/não informado Campo obrigatório, formato numérico, pode conter um dos seguintes valores:

- 1 – Manual 2 - Eletrônico

176 - Medição real da infração menor ou igual ao limite permitido Quando informados, a medição real da infração deve ser menor que o limite permitido.

177 - Código da unidade de medida da infração inválido Campo obrigatório, quando informado medição real, formato numérico, pode conter um dos seguintes valores:

- 01 – km/h

- 02 – kg

- 03 – Dg/l

- 04 – g%

- 05 – Mg/l

- 06 – Db

- 07 – m

- 08 – s

178 - Valor da infração não informado Campo obrigatório.

179 - Prontuário da habilitação informada não encontrado nesta UF O prontuário da habilitação do condutor ou proprietário não se encontra na UF discriminada no AIT, identificada pela BINCO ou informada na qualificação do infrator.

180 - Infração não cadastrada A infração identificada pelo código do órgão autuador, número do auto de infração e código da infração não está cadastrada na BINIT.

181 - Notificação já emitida por este órgão Número da notificação já utilizado pelo órgão autuador.

182 - Data da emissão da notificação inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual a data corrente e deve ter ano maior ou igual a 2000.

183 - Data de vencimento da notificação inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD e deve ter ano maior ou igual a 2000.

184 - UF de emplacamento inválida/não informada Deve pertencer à Tabela de Unidades da Federação.

185 - UF de pagamento inválida/não informada Campo obrigatório e UF deve pertencer à Tabela de Unidades da Federação.

186 - UF de pagamento diferente da UF do órgão autuador e da UF de jurisdição do veículo Somente a UF do órgão autuador ou a UF de jurisdição do veículo podem registrar o pagamento da infração.

187 - Tipo de lançamento inválido/não informado Campo obrigatório, de formato numérico, deve conter um dos seguintes valores:

- 1 – Pagamento

- 2 – Estorno

188 - Data de pagamento inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual a data corrente.

189 - Valor pago não informado Campo obrigatório.

190 - Registro de pagamento em duplicidade Quando o tipo de lançamento for 1 – Registro de Pagamento e já existir pagamento registrado com os mesmos dados informados, não será aceita a transação.

192 - UF da ocorrência inválida/não informada Campo obrigatório e UF deve pertencer a Tabela de UFs

193 - UF da ocorrência diferente da UF do órgão autuador Somente a UF do órgão autuador pode registrar essa origem de ocorrência.

194 - Origem inválida para tipo de ocorrência A origem da ocorrência deve ser compatível com o tipo de ocorrência.

195 - Tipo da ocorrência inválido/não informado Campo obrigatório, de formato numérico, deve conter um dos seguintes valores:

- 01 – defesa da autuação em trânsito

- 02 – defesa da autuação em julgamento

- 03 – defesa da autuação deferida

- 04 – defesa da autuação indeferida

- 05 –

- 06 – suspensação de multa/pontuação

- 07 – cancelamento de multa/pontuação

- 08 – reativação de multa/pontuação

- 09 – recurso de multa em trânsito

- 10 – recurso de multa em julgamento

- 11 – recurso de multa deferido

- 12 – recurso de multa indeferido

196 - Origem da ocorrência inválido/não informado Campo obrigatório, de formato numérico, deve conter um dos seguintes valores:

- 1 – JARI

- 2 – CETRAN

- 3 – Órgão Autuador

- 4 – Poder Judiciário

- 5 – DETRAN de Protocolo

197 - Data da ocorrência inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual à data corrente.

198 - Número do processo não informado Campo obrigatório.

199 - Nome do infrator não informado Campo obrigatório.

## Códigos de 200 a 299

200 - Dados de endereçamento não informados Campo obrigatório.

201 - Código de município do infrator inválido/não informado Campo obrigatório, deve ser numérico, maior que zero.

202 - Código de município do infrator não cadastrado Deve pertencer a Tabela de Municípios do sistema RENAVAM.

203 - Modelo da Carteira de Habilitação do infrator não informado Campo Obrigatório e tabelado, que Informa se a Carteira de Habilitação do infrator é do modelo CNH com foto (Renach) ou do modelo CNH sem foto (PGU), ou ainda se é Habilitação Estrangeira. O formato deve ser numérico de tamanho igual a 1 e deve conter um dos seguintes valores: 1 = CNH Sem foto (PGU) 2 = CNH Com foto e assinatura (Renach) 3 = Habilitação Estrangeira (Não gera pontuação)

204 - Número de registro da CNH do infrator não informado Campo obrigatório para os modelos de carteira de habilitação nacionais (1 – PGU ou 2 – RENACH).

205 - UF de expedição da CNH do infrator inválida / não informada Campo Obrigatório para os modelos de carteira de habilitação nacionais (1 – PGU ou 2 – RENACH) e tabelado conforme tabela de UFs. Para o modelo 3 (Habilitação Estrangeira), o campo deverá conter brancos. O formato deve ser alfanumérico de tamanho igual a 2, representando uma Sigla da Unidade da Federação onde foi expedida a CNH do infrator.

206 - Data da apresentação inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual à data corrente.

207 - UF da CNH é obrigatória para PGU Campo obrigatório, quando o argumento de pesquisa é 4 – CNH modelo sem foto (PGU).

208 - Indicador da tabela de contas do órgão autuador inválido/não informado Campo obrigatório, formato numérico, deve estar entre 01 e 20.

209 - Data início para consulta inválida Deve ser numérico no formato AAAAMMDD, menor ou igual à data corrente.

210 - Indicador da tabela de contas não cadastrado para esse órgão autuador Não existe conta do órgão autuador cadastrada para o indicador informado, na Tabela de Órgãos Autuadores. O administrador dessa Tabela é o DENATRAN, que deve ser procurado para as correções necessárias.

211 - Data final para consulta inválida Deve ser numérico no formato AAAAMMDD, menor ou igual à data corrente.

213 - Número da autenticação inválido Campo numérico, no formato NNNNNN.

214 - Data de crédito inválida Quando informada, deve ser numérica, no formato AAAAMMDD, maior ou igual à data do pagamento.

217 - UF de emplacamento informada obrigatória para veículo de placa antiga Quando o veículo autuado estiver com placa antiga, a UF de emplacamento do veículo autuado deverá ser informada.

219 - CEP do infrator inválido/não informado Campo obrigatório, no formato NNNNNCCC.

220 - Cancelamento de registro de pagamento para pagamento inexistente Só será aceito o cancelamento de registro de pagamento quando todos os dados do cancelamento forem idênticos aos dados do pagamento registrado.

222 - Indicador do argumento de pesquisa inválido/não informado Campo obrigatório e tabelado que indica a classificação do argumento de pesquisa. O formato deve ser numérico de tamanho igual a 1 e deve conter um dos seguintes valores: 1 = CPF 2 = CNPJ 3 = CNH modelo com foto (RENACH) 4 = CNH modelo sem foto (PGU) 5 = Habilitação Estrangeira

223 - Argumento de pesquisa inválido/não informado Campo obrigatório. Deve conter o número do documento que identifica o condutor / proprietário para consulta de infrações, conforme o indicador do argumento de pesquisa. Se o argumento se tratar de um CPF ou CNPJ, deverá conter os dígitos verificadores válidos.

224 - UF origem do cancelamento de registro deve ser igual à UF origem do registro normal Só será aceito o cancelamento de registro da UF que fez o registro normal do pagamento ou da ocorrência através das transações 414 e 416, respectivamente.

225 - Medição real da infração inválida A medição real da infração não está no formato numérico.

226 - Limite permitido inválido O limite permitido não está no formato numérico.

227 - Indicador de pontuação inválido/não informado Campo obrigatório no formato NN.

228 - Número do documento de arrecadação inválido/não informado Campo obrigatório, no formato numérico.

229 - UF de jurisdição do veículo inválida/não informada Campo obrigatório e UF deve pertencer a Tabela de Unidades da Federação.

230 - UF de jurisdição informada difere da UF de jurisdição registrada na infração UF de jurisdição deve ser a mesma registrada na infração.

231 - Número de registro do condutor não existe na BINCO O número de registro da CNH do condutor informado no AIT (CNH modelo 2 - RENACH) não existe na BINCO.

232 - Número da notificação inválido/não informado Campo obrigatório, no formato numérico.

233 - UF do órgão autuador informada difere da UF do órgão autuador cadastrada na infração ou na Tabela de Órgãos Autuadores A UF do Órgão Autuador informada e a cadastrada na infração deverão ser iguais e pertencente à Tabela de Órgãos Autuadores.

234 - UF de expedição da CNH do infrator difere da UF registrada na BINCO UF de expedição da CNH (modelo Renach) deve ser igual a registrada na BINCO.

235 - Registro de infrator em duplicata A infração já tem um infrator registrado.

236 - Dados do condutor incompletos Quando o condutor é registrado na infração os campos modelo da CNH, número de registro da CNH e UF de expedição da CNH devem ser informados simultaneamente.

237 - Código do país e UF de emplacamento não devem ser informados simultaneamente O veículo autuado, ou é veículo estrangeiro (com código de país preenchido), ou é veículo nacional placa antiga (com UF de emplacamento informada), portanto, os dois campos não devem ser informados simultaneamente.

238 - Número do Sedex inválido Campo numérico.

239 - Data da postagem inválida Data válida, no formato AAAAMMDD, menor ou igual à data atual.

240 - Data da situação de entrega inválida Data válida, no formato AAAAMMDD, menor ou igual à data atual.

241 - Situação de entrega inválida Campo numérico, no formato NN. Quando preenchido, deve pertencer a Tabela de Situações de Entrega.

242 - Código do banco do pagamento inválido Campo numérico.

243 - Número do terminal financeiro inválido Campo numérico.

244 - Inconsistência na consulta à UF de jurisdição do veículo Quando a UF de jurisdição do veículo não estiver integrada ao RENAINF, a BINIT comandará uma transação 912 – Consulta a Base Estadual por Placa para obter os dados do veículo e seu proprietário. Caso o retorno da transação 912 não esteja consistente (placa correta e tamanho correto da mensagem de retorno), a BINIT formatará o código 244.

245 - Data início para consulta maior que data corrente Quando informada, a data início para consulta deve ser menor ou igual à data corrente.

246 - Data fim para consulta maior que data corrente Quando informada, a data fim para consulta deve ser menor ou igual à data corrente.

247 - Data início para consulta maior que data fim para consulta. A data início para consulta deve ser menor ou igual a data fim para consulta

248 - Data início para consulta ou data fim para consulta não informada. Para consultas por período, quando a data início para consulta for informada, a data fim para consulta também deve ser informada, e vice-versa.

249 - AIT registrado, sem indicação de candidato a infrator devido à existência de mais de um condutor para o mesmo CPF na BINCO. O registro do AIT foi efetuado com sucesso. Mas não foi possível indicar o candidato a infrator, devido a existência de mais de uma CNH para o CPF do proprietário/arrendatário informado.

250 - Veículo transferido, recomece o processo caso o veículo não tenha sido transferido para o seu estado. Na notificação da autuação, caso o veículo tenha sido transferido da UF de jurisdição após o registro do AIT, a infração será cancelada e o órgão autuador deverá recomeçar o processo no RENAINF para enviar a notificação de penalidade para o novo proprietário, caso o veículo não tenha sido transferido para o seu estado.

251 - Registro e Pontuação de Infrator efetuado. UF de habilitação atual diferente da UF de expedição da CNH. A transação foi efetuada com sucesso, mas a UF informada é diferente da UF atual da CNH (RENACH).

252 - Motivo do cancelamento inválido/não informado. Campo obrigatório, de formato numérico, deve conter um dos seguintes valores:

- 1 – Estorno

- 2 – Inconsistência

- 3 – Multa indevida

- 4 – Veículo transferido (esse motivo só poderá ser registrado pelo Sistema)

253 - Data do cancelamento inválida/não informada. Campo obrigatório, deve ser numérico no formato AAAAMMDD, menor ou igual a data corrente.

254 - Cancelamento negado. Infração já notificada a penalidade. Para infrações com penalidade já notificada não é possível comandar essa transação.

255 - Código RENAINF inválido/não informado. Deve estar registrado no Sistema RENAINF. Deve ser igual ao gerado pelo Sistema RENAINF no registro da infração de trânsito (transação 411).

256 - Medição considerada é campo obrigatório quando a unidade de medida é km/h Campo obrigatório para as infrações por excesso de velocidade.

257 - Registro de notificação de penalidade para infração sem notificação da autuação. Não pode ser registrada a notificação de penalidade de infração sem registro da notificação da autuação.

258 - Notificação de penalidade já registrada para essa infração Não é permitido o registro de notificação de penalidade caso já tenha sido registrado uma notificação de penalidade anteriormente para a infração.

259 - Registro de pagamento para infração sem notificação de penalidade Somente o órgão autuador pode registrar o pagamento de infração sem notificação da penalidade.

260 - Tipo de ocorrência não aceito para infração com notificação de penalidade As ocorrências de defesa da autuação em trânsito, defesa da autuação em julgamento, defesa deferida, defesa indeferida, cancelamento de autuação não são aceitas para infração com notificação de penalidade registrada no RENAINF.

261 - Tipo de ocorrência não aceito para infração sem notificação de penalidade As ocorrências de cancelamento de multa, suspensão de multa, recurso de multa em trânsito, recurso de multa em julgamento, recurso de multa deferido e recurso de multa indeferido não são aceitas para infração sem notificação de penalidade registrada no RENAINF.

262 - UF origem da transação inválida para o tipo de ocorrência informado A UF origem da transação deve obedecer a Tabela de Tipo de Ocorrência x UF Origem da Transação.

263 - Reativação sem suspensão ou cancelamento correspondente Só pode ser registrada a reativação de multa no RENAINF, se existir uma suspensão de multa ou cancelamento de multa com os mesmos dados informados.

264 - Defesa da autuação deferida ou indeferida sem defesa da autuação em julgamento Só pode ser registrado deferimento e indeferimento de defesa da autuação para infração com defesa da autuação em julgamento registrada.

265 - Recurso deferido ou indeferido sem recurso em julgamento correspondente Só pode ser registrado deferimento e indeferimento de recurso de multa para infração com recurso de multa em julgamento registrado.

266 - Notificação de autuação já registrada para essa infração Não é permitido o registro de notificação de autuação caso já tenha sido registrado uma notificação de autuação anteriormente para a infração.

267 - Transação efetuada, veículo transferido para outra UF A transação foi efetuada, e o sistema informa que o veículo foi transferido para outra UF.

268 - Cancelamento negado. Infração com defesa da autuação registrada Não é possível cancelar o registro de infrações que tenham defesa da autuação registrada (em trânsito, em julgamento, deferida ou indeferida).

269 - Data limite da defesa da autuação inválida/não informada Campo obrigatório, deve ser numérico no formato AAAAMMDD, maior ou igual à data da emissão da notificação da autuação mais 15 dias.

270 - Registro de notificação de penalidade para infração com defesa da autuação em julgamento ou defesa da autuação deferida Não é permitido o registro de notificação de penalidade para infração com registro de defesa da autuação em julgamento ou defesa da autuação deferida.

271 - Cancelamento de registro não existente no RENAINF O registro a ser cancelado não foi encontrado no RENAINF.

272 - Valor de pagamento diferente do informado no registro da infração Só aceita valor de pagamento igual ao valor informado no registro da infração (+/- R$0,05) ou valor de pagamento igual a 80% do valor informado no registro de infração (+/- R$0,05).

273 - Suspensão não permitida para infração com registro de cancelamento de multa ativo Não é permitido o registro de suspensão de multa para infração com cancelamento de multa ativo.

274 - Registro e pontuação de infrator não permitido para infração com suspensão ou cancelamento de multa ativo Não é permitido o registro e pontuação de infrator de infração com registro de suspensão ou cancelamento de multa ativo.

275 - Defesa da autuação em julgamento já registrada para essa infração Não é permitido o registro de defesa da autuação em julgamento em duplicidade.

276 - Deferimento ou indeferimento da defesa da autuação já registrado para essa infração Não é permitido o registro de deferimento ou indeferimento da defesa da autuação para infração com defesa da autuação deferida ou indeferida.

277 - Medição considerada informada inválida Deve ser numérico e diferente de zero.

278 - Ocorrência em duplicidade Não é permitido o registro em duplicidade de ocorrência com todos os dados iguais a outra ocorrência já registrada para a infração.

279 - Cancelamento negado. Defesa da autuação deferida ou indeferida Não é permitido o registro de cancelamento de ocorrência de defesa da autuação em julgamento caso já tenha sido registrado o deferimento ou indeferimento da defesa da autuação dessa infração.

280 - Cancelamento negado. Recurso deferido ou indeferido Não é permitido o registro de cancelamento de ocorrência de recurso em julgamento, caso já tenha sido registrado o deferimento ou indeferimento deste recurso.

281 - Cancelamento negado. Suspensão ou cancelamento com reativação Não é permitido o registro de cancelamento de ocorrência de suspensão ou cancelamento de multa, caso já a suspensão ou cancelamento já tenha sido reativada.

282 - Registro de infrator para infração sem notificação da penalidade Para o registro e comando de pontuação para infrator, a infração deve ter sido penalizada, ou seja, deve ter sido registrada a notificação da penalidade para a infração.

283 - Valor de repasse inválido Campo numérico.

284 - Valor de repasse maior que valor pago O valor de repasse ao órgão autuador deve ser menor ou igual ao valor pago.

285 - Não há registro de pagamento para os argumentos informados Não há pagamento registrado no RENAINF para os argumentos consultados: infração e período.

286 - Tipo de condicionalidade da transação inválido Tipo de condicionalidade da transação deve ser igual a 1 ou 2.

287 - Para tipo de lançamento igual a 2 é obrigatório informar condicionalidade igual a 1 Informar condicionalidade 1 quando tipo de lançamento for 2.

288 - UF origem da transação diferente da UF de jurisdição do veículo A transação de registro de repasse deve ser efetuada pela UF de jurisdição do veículo que está informando o repasse de multa arrecadadas na UF de jurisdição para o órgão autuador.

289 - Identificação de repasse não informada Campo obrigatório.

290 - Identificação de repasse já registrada por essa UF A identificação de repasse não pode se repetir para uma mesma UF. Não é permitido o registro em duplicidade de um mesmo repasse.

291 - Data de repasse inválida/não informada Data válida, obrigatória, menor ou igual à data corrente.

292 - Tipo de repasse inválido/não informado Campo obrigatório, no formato numérico. Deve pertencer à tabela de Tipo de Repasse.

293 - Código do banco origem do repasse inválido/não informado Campo obrigatório, no formato numérico.

294 - Código da agência origem do repasse não informado Campo obrigatório.

295 - Código do banco destino do repasse inválido/não informado Campo obrigatório, no formato numérico.

296 - Código da agência destino do repasse não informado Campo obrigatório.

297 - Número da conta-corrente destino do repasse não informado Campo obrigatório.

298 - Valor repassado inválido/não informado Campo obrigatório, no formato numérico.

299 - Quantidade de infrações repassadas inválida/não informada Campo obrigatório, no formato numérico.

## Códigos de 300 a 399

300 - Identificação de repasse não registrada A identificação do repasse da infração deve ser previamente registrada pela transação 430 – Registra Informações de Repasse ao Órgão Autuador.

301 - Infração não registrada como paga Não é permitido o registro de repasse de uma infração que não tenha sido registrada como paga no RENAINF. A UF de jurisdição que recebeu o pagamento da multa deve registrar o pagamento efetuado através da transação 414 – Registra Pagamento, e só então, registrar o repasse da arrecadação.

302 - Registro de infração repassada em duplicidade Não é permitido o registro de uma infração repassada em duplicidade.

303 - Infração já registrada em outro repasse A infração informada já foi registrada em outro repasse. Essa crítica não será realizada se a transação for enviada com a condicionalidade ‘2’.

304 - Valor recolhido para o FUNSET inválido/não informado Campo obrigatório, formato numérico, diferente de zero, com 2 decimais.

305 - Valor recolhido para o DETRAN inválido/não informado Campo obrigatório, formato numérico, diferente de zero, com 2 decimais.

306 - Valor recolhido para o DENATRAN inválido/não informado Campo obrigatório, formato numérico, diferente de zero, com 2 decimais.

307 - Data de repasse da infração diferente da data do repasse total A data de repasse da infração, informada na transação 431 – Registra Infrações Repassadas ao Órgão Autuador, deve ser a mesma informada no registro do repasse na transação 430 – Registra Informações de Repasse.

308 - Registro de infração para infração já registrada como paga Já existe um registro de pagamento para a infração na BINIT, embora com dados de pagamento diferentes ( número do documento de arrecadação e/ou valor e/ou data de pagamento). Essa crítica não será realizada para as transações com condicionalidade 2.

309 - Existe uma Ocorrência 20 ativa para este auto Existe uma Ocorrência 20 de cancelamento ativa para este auto de infração.

315 - Argumento de pesquisa não informado Nenhum argumento de pesquisa foi informado. Informe um dos argumentos: trio (código órgão autuador/AIT/código infração) ou Código do Renainf.

316 - Dois argumentos de pesquisa informados Os dois argumentos de pesquisa: trio (código órgão autuador/AIT/código infração) e Código do Renainf estão preenchidos. Informe apenas um deles.

317 - Veículo baixado, infração cometida há mais de 1 ano Data da infração menor que a data atual – 1 ano.

318 - Veículo Baixado BIN com indicação de que o veículo foi baixado.

320 - Infração cancelada, veículo transferido para UF do órgão autuador O veículo foi transferido para a UF do próprio órgão autuador, após o registro da infração (transação 411) no RENAINF.

321 - Data de emissão da notificação de autuação ≥ data limite de defesa

322 - Data de emissão da notificação de penalidade ≥ data de vencimento

323 - Data de expedição da notificação de penalidade ≤ data de emissão da notificação de autuação

325 - Informações de Conta inválidas para órgão autuador federal Quando se tratar de órgão autuador federal e o tipo de repasse for 5 (GRU), não pode haver informação de conta cadastrada nem informada.

326 - Infração transferida para o novo DETRAN de jurisdição do veículo

327 - Infração transferida para a UF do órgão autuador, infração cancelada na BINIT

328 - Situação de exigibilidade inválida Quando o valor de situação-exigibilidade for diferente de 1 ou 0.

329 - Não foi encontrada infração exigível para esse veículo Existem infrações para o veículo, porém nenhuma exigível.

330 - AIT já cadastrado Já existe um auto de infração com o mesmo número de auto e código do órgão autuador cadastrado na BINIT.

331 - Novo prazo inválido/não informado Campo obrigatório, deve ser numérico no formato AAAAMMDD.

332 - Novo prazo limite da defesa menor que a data de emissão da autuação O Novo Prazo Limite da Defesa deve ser maior que a Data de Emissão da Autuação.

333 - Alteração do prazo para notificação não registrada na BINIT O novo Prazo Data limite da Defesa só será aceito se houver notificação de autuação, e o novo prazo da Data Vencimento da Notificação da Penalidade só será aceito se houver notificação de penalidade.

334 - Novo prazo do vencimento da notificação menor do que a data de emissão da autuação O Novo Prazo da Data Vencimento da Notificação da Penalidade deve ser maior que a Data de emissão da notificação de penalidade.

335 - Novo prazo limite da defesa para infração com notificação de penalidade ativa Quando a Infração já possuir Notificação de Penalidade, o prazo limite da defesa só será aceito se essa notificação estiver suspensa.

336 - Novo prazo é menor ou igual ao já existente O novo Prazo (Data limite da Defesa ou Data Vencimento da Notificação da Penalidade) deve ser maior que o prazo correspondente já cadastrado.

337 - Alteração de prazo para infração que já está paga O novo Prazo (Data limite da Defesa ou Data Vencimento da Notificação da Penalidade) só será aceito se a infração não estiver paga.

338 - Indicador de alteração da data inválido/não informado Para indicador de Alteração da Data de Notificação de Autuação/ Notificação de Penalidade, os valores válidos são:

- 1 – alteração da Data Limite de Defesa 2 – alteração da Data de Vencimento da Notificação da Penalidade

339 - Há mais infrações que o suportado pela consulta. Refinar critérios de pesquisa Existem mais de 100 infrações para a placa de veículo pesquisada.

340 - Tente mais tarde. O DETRAN do veículo ainda não acatou o cancelamento da infração enviado anteriormente Há uma transação 420 deste AIT no restart.

341 - UF de jurisdição do veículo diferente da UF do órgão autuador A UF de jurisdição do veículo e a UF do órgão autuador têm que ser iguais para motivo de cancelamento 5.

342 - Registro de infrator para infração sem notificação de autuação Não é permitido registro de real infrator para infração sem notificação de autuação.

343 - Prazo vencido para registro do real infrator no RENAINF Não é permitido registro/exclusão de real infrator para infração que possua informe de pontuação ao DETRAN de habilitação.

344 - Infração de proprietário/arrendatário Não é permitido o registro de real infrator para infrações que contenham um código de infração do tipo proprietário/ arrendatário.

345 - Inclusão de registro de Repasse já registrado Não é permitido registro de repasse em duplicidade.

346 - Registro de repasse inexistente no RENAINF Não é possível o cancelamento de repasse não registrado no RENAINF.

347 - Valor repassado diferente do valor do repasse no RENAINF Não é permitido o registro de repasse com valor repassado diferente do valor do repasse solicitado.

348 - Tentativa de exclusão de registro de repasse já excluído previamente Registro de repasse já excluído anteriormente.

349 - Data do repasse inválida/não informada Campo numérico no formato AAAAMMDD. Obrigatório.

350 - Data de repasse superior à data atual Data de repasse não pode ser superior a data atual.

351 - UF do DETRAN de Arrecadação da Infração igual a UF do órgão favorecido Não é permitido o registro de solicitação de repasse para infração paga na própria UF do órgão favorecido.

352 - UF do DETRAN de Arrecadação da infração inválida/não informada Campo obrigatório. Deve pertencer a Tabela de UF.

353 - UF origem da transação diferente da UF do DETRAN de Arrecadação da infração Não é permitido o registro de repasse por UF diferente da UF do DETRAN de Arrecadação.

354 - Indicador da Tabela de Contas indevidamente informado

355 - Cancelamento indevido para pagamento em processo de REPASSE

356 - Repasse cancelado pelo órgão autuador. Não pode ser feito o registro do repasse

357 - Data Pagamento da infração fora do limite para uso desta transação

358 - Dados informados indevidamente; informar somente os dados para exclusão

360 - Pagamento de valor com desconto após a data de vencimento Registro de pagamento não pode ser aceito porque o valor pago informado é um valor com desconto (está entre o valor original – 20% +/- R$ 0,05) e a data de pagamento informada é maior que a data de vencimento da notificação da penalidade (TR413) + 5 dias.

361 - Tipo de ocorrência não aceito para infração sem notificação de autuação Não é permitido o registro da defesa da autuação em julgamento para infração sem registro de notificação da autuação.

362 - Órgão autuador não habilitado na Tabela de Delegação do Repasse Financeiro O órgão autuador deverá estar registrado na Tabela de Delegação do Repasse Financeiro para que possa registrar infrações.

363 - Tipo de documento do condutor não habilitado inválido / não informado Deverá pertencer a Tabela de Tipo de Documento do Condutor não Habilitado, quando o modelo da habilitação do condutor for igual a 4 – condutor não habilitado. Nos demais modelos de habilitação do condutor, não deverá ser informado.

364 - Número do documento do condutor não habilitado inválido / não informado Preenchimento obrigatório, quando tipo de documento do condutor não habilitado for diferente de zero, brancos ou 9. Quando se tratar de CPF ou CNPJ, deverá possuir dígito verificador válido.

365 - Tipo de documento do embarcador / transportador inválido / não informado Deverá ser informado quando se tratar de infrações de código 6831 ou entre 9016 e 9296, com os valores 1 – CPF ou

- 2 – CNPJ. Não deverá ser informado nos demais códigos de infração.

366 - Número do documento do embarcador / transportador inválido / não informado Preenchimento obrigatório, quando tipo de documento do embarcador / transportador for diferente de zero ou brancos. Deverá possuir dígito verificador válido.

367 - Código de infração inválido Os códigos de infração 9016-0 a 9296-2 não podem ser registrados.

368 - Código do desdobramento da infração inválido / não informado Campo obrigatório. Numérico.

369 - Código do desdobramento da infração não cadastrado A relação infração e código de desdobramento da infração deve pertencer à Tabela de Infrações.

370 - Tipo de penalidade inválido / não informado Campo obrigatório. Numérico. Valores aceitos conforme consta no Dicionário de Dados.

371 - Penalidade de multa não aceito para infração com solicitação de penalidade de advertência por escrito deferida Não é possível registrar penalidade de multa para infração com ocorrência de solicitação de penalidade de advertência por escrito deferida.

372 - Registro de penalidade não aceito para infração com solicitação de penalidade de advertência por escrito em julgamento Não é possível registrar notificação de penalidade para infração com ocorrência de solicitação de penalidade de advertência por escrito em julgamento.

373 - Penalidade de advertência não aceito para infração com solicitação de penalidade de advertência por escrito indeferida Não é possível registrar penalidade de advertência para infração com ocorrência de solicitação de penalidade de advertência por escrito indeferida.

374 - Infração sem notificação de autuação Não é possível registrar a transação sem que seja registrada a notificação de autuação.

375 - Tipo de ocorrência já registrado para essa infração Não é possível registrar uma ocorrência do tipo 14, 15 ou 16, pois já há um registro anterior ativo.

376 - Solicitação de advertência por escrito deferida ou indeferida sem solicitação de advertência por escrito em julgamento É necessário registrar a solicitação de advertência em julgamento, antes de registrar o resultado (deferimento ou indeferimento).

377 - Solicitação de advertência por escrito deferida ou indeferida em infração com resultado da solicitação de advertência já registrado Não é possível registrar um resultado de solicitação de advertência em infração que já tenha o resultado registrado (deferimento ou indeferimento).

378 - Não é possível registrar infrator em infração com condutor registrado no AIT Só é possível registrar o infrator se o mesmo não tiver sido identificado no auto de infração.

379 - Cancelamento negado. Infração com solicitação de penalidade de advertência por escrito Não é possível cancelar o registro da infração.

380 - Cancelamento negado. Infração com pagamento registrado Não é possível cancelar o registro da infração.

381 - Cancelamento negado. Infração com desvinculação de multa Não é possível cancelar o registro da infração.

382 - Indicador de notificação por edital inválido / não informado Campo obrigatório. Numérico. Valores aceitos conforme Dicionário de Dados.

383 - Data de notificação por edital inválida / não informada Data válida no formato AAAAMMDD. Campo obrigatório quando o indicador de notificação por edital for igual a 2 – sim, e não deve ser informado quando o indicador for igual a 1 – não.

384 - Notificação de autuação ou de penalidade por edital já registrada para essa infração Não é possível registrar notificação por edital em infração que já possua esse registro.

385 - Notificação de autuação ou de penalidade por edital sem registro anterior de notificação de autuação ou de penalidade normal Só é possível registrar o infrator se o mesmo não tiver sido identificado no auto de infração.

386 - Data de notificação por edital anterior a data de emissão da notificação normal A data de notificação por edital deve ser posterior à data de emissão da notificação normal.

387 - UF da desvinculação inválida / não informada Campo obrigatório. Valores conforme a Tabela de UFs.

388 - UF origem da transação diferente da UF da desvinculação informada A UF de desvinculação deve ser igual à UF origem da transação.

389 - UF da desvinculação diferente da UF do órgão autuador e da UF de jurisdição do veículo A desvinculação só pode ser registrada pela UF do órgão autuador e pela UF de jurisdição do veículo autuado.

390 - Motivo da desvinculação inválido / não informado Campo obrigatório. Numérico. Valores aceitos conforme Tabela de Motivos de Desvinculação.

391 - Motivo da desvinculação incompatível com a UF de desvinculação O motivo da desvinculação deve ser compatível com a UF de desvinculação, conforme consta na Tabela de Motivo de Desvinculação x UF de desvinculação.

392 - Número do processo de desvinculação inválido / não informado Campo obrigatório. Não pode começar com branco.

393 - Data da solicitação da desviculação / cancelamento da desvinculação inválida / não informada Campo obrigatório. Data válida no formato AAAAMMDD. Se tipo de lançamento = 2 – cancelamento de registro, a data de cancelamento deve ser posterior ou igual à data da solicitação de desvinculação.

394 - Infração já desvinculada do veículo autuado Já existe registro de desvinculação de multa para a infração informada.

395 - UF da desvinculação diferente da UF da desvinculação do registro normal Somente a própria UF da desvinculação pode comandar o cancelamento do registro de desvinculação.

398 - Não existe duplicidade para a infração informada Para a exclusão de infração é necessário que exista duplicidade da mesma (OA, AIT e Infração iguais).

399 - UF Origem Transação não está autorizada a solicitar restart da infração A UF de origem da transação deve estar relacionada a infração (UF do OA ou UF de Jurisdição)

## Códigos de 400 a 499

400 - UF destino transação inválida ou não informada UF de destino da transação não foi informada ou não pertence à tabela de UF do sistema Renainf.

401 - UF Destino da transação não relacionada à infração A UF de Destino da transação deve estar relacionada à infração (UF do OA ou UF de Jurisdição).

402 - Código da transação inválido ou não informado O número da transação é obrigatório e deve pertencer à tabela de transações do sistema Renainf.

403 - Transação ainda não enviada para a BINIT A transação solicitada ainda não foi registrada a BINIT.

404 - Ocorrência inválida para a transação O campo Ocorrência só é válido para as transações 414 e 416.

405 - Veículo sem registro de Leilão de Veículo, ou situação de leilão incompatível com a desvinculação Para desvinculação de infração por Motivo de Leilão, o veículo deve possuir registro de leilão no sistema Renavam com motivo compatível para a desvinculação (AINDA NÃO IMPLEMENTADO).

406 - Veículo sem registro de Restrição RFB, ou restrição RFB em situação incompatível com a desvinculação Para desvinculação de infração por Motivo RFB o veículo deve possuir registro de Restrição RFB no sistema Renavam com motivo igual a Destinação.

407 - Identificação repasse e código Renainf informados Devem ser informados apenas um dos campos.

408 - Identificação Repasse e Código Renainf não foram informados Pelo menos um dos campos deve ser informado.

409 - UF origem da transação não relacionada com a infração ou repasse A UF de Origem da transação deve estar relacionada a infração (UF OA ou UF de Jurisdição)

410 - Cancelamento de registro pela UF de jurisdição possui restrição RFB em situação incompatível Cancelamento da desvinculação só poderá ocorrer para motivo RFB, se a restrição no sistema Renavam for igual a Destinação.

411 - Infração fora de vigência A infração não é (ou era) válida na data de ocorrência informada na 411.

412 - Valor da infração fora da faixa Valor da infração informado não corresponde com faixa estabelecida.

413 - Desconto de 40% indevido (multa sem a opção do desconto SNE) O desconto de 40% não está registrado no SNE.

437 - Não existe Notificação de Penalidade para Cancelamento Inexistência de Notificação de Penalidade para cancelamento.

438 - Motivo Inválido/Não Informado O Motivo do cancelamento deve ser preenchido de acordo com a tabela do sistema Renainf.

439 - Cancelamento negado. Infração com notificação de penalidade cancelada Não é permitido o Cancelamento de uma Infração (transação 420) quando existir uma Notificação de Penalidade cancelada.

442 - Imagem para auto do tipo 3 não enviada Para tipo de auto = 3 (Eletrônico com imagem) informado na TR 411, antes do envio da 412 será obrigatória a existência de imagens.

444 - Tipo-Foto Inválido

445 - Foto-Base64 inválida

446 - Foto já existente

448 - Renainf inválido

449 - Número do Auto de Infração inválido

450 - Infração possui tipo de foto repetido

451 - Nenhuma foto enviada

452 - Registro recusado conforme Deliberação FreeFlow 277/2026 Resolução para que as Tr.411, 412 e 413 não aceitem infrações de não pagamento de pedágio FreeFlow (7730-2)

## Códigos de 800 a 899

859 - Órgão autuador Competente inválido/não informado Campo obrigatório, quando o Órgão Autuador não trabalhar nesta modalidade este campo deve ser igual ao Órgão Autuador da infração.

860 - Órgão autuador Competente não cadastrado Órgão Autuador Competente deve pertencer à tabela de Órgãos Autuadores do sistema Renainf.

861 - Órgão autuador Competente não pertence à mesma UF do Órgão Autuador

862 - Obrigatório o preenchimento dos campos para infrações de condutor abordado Os campos Indicador-assinatura-auto e os dados do condutor são obrigatórios para infrações de condutor abordado. Códigos incluídos inicialmente: 5169-1, 5169-2, 7579-0 e 7650-0.

## Códigos de A00 a A99

A01 - Tipo de registro inválido/não informado Tipo de registro diferente de 0, 1, 2, 3 ou 9.

A02 - Tipo de lançamento inválido/não informado Tipo de lançamento diferente de 1 ou 2.

A03 - Identificação do arquivo inválido/não informado Identificador do arquivo não é “K3244.K29822”.

A04 - Identificação do arquivo diferente da informada no header Registro com identificação do arquivo diferente da identificação do header.

A05 - Data de geração do arquivo inválida/não informada - arquivo recusado Data de geração do arquivo inválida/não informada.

A06 - Data de geração do arquivo maior do que a data do processamento - arquivo recusado Data de geração do arquivo maior do que a data do processamento.

A07 - Hora de geração do arquivo inválida/não informada - arquivo recusado Hora de geração do arquivo inválida/não informada.

A08 - O código de retorno não está em “branco” Código de retorno não está em “branco” no registro.

A09 - UF do Órgão Autuador/Favorecido inválida/não informada UF do Órgão Autuador/Favorecido inválida/não informada.

A10 - UF do Órgão Autuador/Favorecido diferente da informada no header UF do Órgão Autuador/Favorecido diferente da informada no header.

A11 - Órgão Autuador/Favorecido inválido/não informado Órgão Autuador/Favorecido inválido/não informado.

A12 - Órgão Autuador/Favorecido não cadastrado Órgão Autuador/Favorecido não cadastrado no Renainf.

A13 - Órgão Favorecido não pode ser a PRF ou o DNIT No registro tipo 1 (bloqueto) está informado como órgão favorecido a PRF ou o DNIT.

A14 - Órgão Autuador deve ser a PRF ou o DNIT No registro tipo 2 (GRU) está informado como órgão autuador um órgão diferente da PRF ou do DNIT.

A15 - Identificação do repasse não informada Identificação do repasse não informada no registro.

A16 - Identificação de repasse não registrada A chave código-órgão-autuador / identificação-repasse não existente no Renainf.

A17 - Identificação do repasse já registrada A chave código-órgão-autuador / identificação-repasse não pode existir no Renainf.

A18 - UF do DETRAN de Arrecadação da infração igual à UF do órgão Autuador/Favorecido UF do DETRAN de Arrecadação da infração igual à UF do órgão Autuador/Favorecido.

A19 - UF do DETRAN de Arrecadação da infração inválida/não informada UF do DETRAN de Arrecadação da infração inválida/não informada no registro.

A20 - CNPJ inválido/não informado CNPJ não alfanumérico ou não informado.

A21 - DV do CNPJ inválido DV do CNPJ inválido, de acordo com a seguinte regra de negócio: Utilizar o módulo 11, descrito abaixo, considerando as 12 primeiras posições que compõem o CNPJ-Detran- arrecadação (composto de caracteres alfanuméricos), já que a 13ª posição é o primeiro DV e a 14ª é o segundo: α) Converter cada caractere alfanumérico em valor numérico utilizando seu valor decimal da tabela ASCII subtraído de 48 (números de 0 a 9 mantêm seus valores correspondentes; letras A a Z assumem valores de 17 a 42); β) Multiplicar cada um dos valores obtidos, iniciando-se da direita para a esquerda e pela sequência de pesos de 2 a 9, ou seja: 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4 e 5; γ) Somar o resultado de cada produto obtido na multiplicação do item anterior, obtendo-se um total “X”; δ) Dividir o total “X” por 11 (Y = X/11) e determinar o resto da divisão (R); ε) Calcular o DV (Dígito Verificador) através da expressão DV = 11 – R. Para os restos de divisão 0 ou 1, o dígito verificador considerado é 0; ζ) Acrescentar este DV na 13ª posição; η) Recalcular o segundo DV, considerando as 13 posições anteriores e aplicando os pesos da direita para a esquerda pela sequência: 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5 e 6.

A22 - Nome da Unidade Favorecida não informado Nome da Unidade Favorecida não informado no registro.

A23 - Código de recolhimento inválido/não informado Código de recolhimento não numérico ou não informado.

A24 - DV do código de recolhimento não informado DV do código de recolhimento não informado no registro.

A25 - Número de referência inválido/não informado Número de referência não numérico ou não informado no registro.

A26 - Mês de competência inválido/não informado Mês de competência não numérico, mês inexistente ou não informado no registro.

A27 - Ano de competência inválido/não informado Ano de competência não numérico ou não informado no registro.

A28 - UG inválida/não informada UG não numérica ou não informada no registro.

A29 - Código do banco destino do repasse inválido/não informado Código do banco destino do repasse não numérico, inexistente em tabela ou não informado no registro.

A30 - Nosso Número não informado Nosso Número não informado.

A31 - Código de barras inválido/não informado. Código de barras não numérico ou não informado no registro.

A32 - DV do código de barra inválido. DV do código de barra inválido, segundo a seguinte regra de negócio: Utilizar o módulo 11, descrito abaixo, considerando os 43 dígitos que compõem o código de barras, já excluída a 5ª posição (é o próprio DV): a) Multiplicar cada um, iniciando-se da direita para a esquerda e pela seqüência de 2 a 9, ou seja; 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, ... e assim por diante; b) Somar o resultado de cada produto obtido na multiplicação do item anterior, obtendo-se um total “X”; c) Dividir o total “X” por 11 (Y = X/11) e determinar o resto da divisão (R); d) Calcular o DV (Dígito Verificador Geral) através da expressão DV = 11 – R. Observação: Utilizar o dígito 1 para os restos: 0 , 10 ou 1 (zero, dez, um).

A33 - Data de vencimento inválida Data de vencimento, se for preenchida, deve ser numérica e uma data válida.

A34 - Valor do repasse inválido/não informado Valor do repasse é não numérico ou não informado.

A35 - Valor do repasse divergente do apurado nas infrações do conjunto O valor do repasse deve ser igual à soma dos valores de repasse das infrações (reg. tipo 3) do conjunto.

A36 - Quantidade de infrações repassadas inválida/não informada Quantidade de infrações repassadas não numérica ou não informada.

A37 - Bloqueto/GRU recusado – há inconsistência no conjunto de infrações Bloqueto/GRU recusado – há inconsistência no conjunto de infrações (reg. Tipo 3).

A38 - Cancelamento de Bloqueto/GRU com repasse registrado Cancelamento de Bloqueto/GRU com repasse registrado no Renainf (via transação 432 para o repasse).

A40 - UF do Órgão Autuador inválida/não informada UF do órgão autuador informada no header do arquivo inexiste na tabela de UF’s ou não foi informada.

A41 - Órgão autuador/favorecido não pertence à UF indicada no nome do arquivo Órgão autuador/favorecido não pertence à UF indicada da identificação do arquivo.

A43 - Órgão autuador diferente do órgão beneficiário e sem delegação Órgão autuador do reg. tipo 3 diferente do órgão beneficiário do bloqueto e sem delegação para o órgão beneficiário (tabela de delegação).

A44 - Número do auto de infração não informado Número do auto de infração não informado.

A45 - Código da infração inválido/não informado Código da infração não numérico, inexistente em tabela do Renainf ou não informado.

A46 - Código RENAINF inválido/não informado Código RENAINF não numérico ou não informado.

A47 - UF do DETRAN de Arrecadação diferente do Bloqueto/GRU UF do DETRAN de Arrecadação do reg. tipo 3 diferente da UF correspondente do Bloqueto/GRU.

A48 - Infração não registrada como paga Deve existir no Renainf uma transação 414 (infração paga) para a infração.

A49 - Registro de infração em duplicidade As infrações devem ser diferentes entre si para o mesmo bloqueto/GRU.

A50 - Infração já registrada em outro repasse Infração já registrada em outro repasse (somente pode participar de um repasse).

A51 - Multa inexistente no RENAINF A chave composta dos campos código-órgão-autuador, número-auto-infração e código-infração deve existir no Renainf.

A52 - Multa não pertence a um veículo da UF do DETRAN de arrecadação A chave composta dos campos código-órgão-autuador, número-auto-infração e código-infração deve ser para um veículo pertencente à UF do Detran de arrecadação.

A53 - Valor do Repasse incorreto no registro tipo 3 Valor do repasse correspondente à multa, conforme definido no Anexo II da Portaria n. 03/2004 do DENATRAN, está informado errado.

A54 - Valor recolhido para o FUNSET inválido/não informado Valor recolhido para o FUNSET não numérico ou não informado no registro.

A55 - Valor recolhido para o DETRAN inválido/não informado Valor recolhido para o DETRAN não numérico ou não informado.

A56 - Valor recolhido para o DENATRAN inválido/não informado Valor recolhido para o DENATRAN não numérico ou não informado.

A57 - Valor recolhido para o DENATRAN incorreto Valor informado não é igual ao valor calculado, conforme definido no Anexo II da Portaria n. 03/2004 do DENATRAN.

A58 - Valor recolhido para o DETRAN incorreto Valor informado não é igual ao valor calculado, conforme definido no Anexo II da Portaria n. 03/2004 do DENATRAN.

A59 - Valor recolhido para o FUNSET incorreto Valor informado não é igual ao valor calculado, conforme definido no Anexo II da Portaria n. 03/2004 do DENATRAN.

A60 - Valor principal informado não é numérico Valor principal, se informado no registro, não é numérico.

A61 - Valor desconto abatimento informado não é numérico Valor desconto abatimento, se informado no registro, não é numérico.

A62 - Valor outras deduções informado não é numérico Valor outras deduções, se informado no registro, não é numérico.

A63 - Valor da multa inválido/não informado Valor da multa não numérico ou não informado.

A64 - Valor da multa não existe no RENAINF Valor da multa informado no registro não existe no Renainf para a infração.

A65 - Quantidade de infrações do repasse diverge da informada no registro de dados do Bloqueto/GRU Quantidade de infrações (reg. tipo 3) do repasse diverge da informada no registro de dados do Bloqueto/GRU.

A66 - Total de registros diferente do informado no trailler Total de registros do arquivo diferente do informado no trailler do arquivo.

A67 - Total de registros inválido/não informado Total de registros não numérico ou não informado.

A68 - Total de registros tipo 1 diferente do informado no trailler Total de registros tipo 1 do arquivo diferente do informado no trailler do arquivo.

A69 - Total de registros tipo 1 inválido/ não informado Total de registros tipo 1 não numérico ou não informado.

A70 - Total de registros tipo 2 diferente do informado no trailler Total de registros tipo 2 do arquivo diferente do informado no trailler do arquivo.

A71 - Total de registros tipo 2 inválido/ não informado Total de registros tipo 2 não numérico ou não informado.

A72 - Total de registros tipo 3 diferente do informado no trailler Total de registros tipo 3 do arquivo diferente do informado no trailler do arquivo.

A73 - Total de registros tipo 3 inválido/ não informado Total de registros tipo 3 não numérico ou não informado.

A74 - Órgão autuador não aderente ao Módulo de Repasse Financeiro do RENAINF Órgão autuador não informou ao Denatran que quer aderir ao Módulo de Repasse Financeiro do RENAINF.

A75 - Há registros do tipo GRU e Boleto no mesmo arquivo – Arquivo Rejeitado Um arquivo não pode conter boleto e GRU. Informações de origens diferentes devem ser enviadas em arquivos diferentes.

A76 - Arquivo já recebido e aceito anteriormente – Arquivo Rejeitado Não serão aceitos arquivos em duplicidade.

A77 - Duplicidade de header – Arquivo Rejeitado Para cada arquivo deve existir apenas um header.

A78 - Localização de trailer inválida. Deve ser o último registro – Arquivo Rejeitado O trailer deve finalizar um arquivo, ou seja, precisa ser o último registro.

A79 - Duplicidade de trailer – Arquivo Rejeitado Para cada arquivo deve existir apenas um trailer.

A80 - Ausência de trailer – Arquivo Rejeitado Para cada arquivo deve existir um trailer.

A81 - Ausência de Boleto/GRU – Arquivo Rejeitado Um arquivo deve conter pelo menos um boleto ou GRU.

A82 - Formato inválido em campos de registros – Arquivo Rejeitado Todos os campos devem obedecer ao formato indicado na sua descrição neste Manual.

A83 - Existência de tipo de registro inválido – Arquivo Rejeitado Registro com tipo de registro diferente de 0, 1, 2, 3 ou 9.

A84 - Data de pagamento da multa fora do limite para uso deste processo Este processo trata apenas pagamentos registrados no RENAINF com data informada a partir de 01/09/2008, inclusive.

A85 - Pagamento de multa recusado para o período de consolidação dos repasses Para a Consolidação Mensal não são aceitos Pagamentos efetuados (data informada) no mês corrente. Conforme regras DENATRAN - Portaria 24 – JULHO 2008, Art. 14, Anexo V, § 1º e § 2º.

A86 - Dados informados indevidamente; informar somente os dados para exclusão Para efetuar a exclusão do registro informar somente os dados necessários à operação, conforme Instruções/ Observações da seção no Manual.

A87 - Código de Barras inconsistente - código do banco diferente do informado As posições 1 a 3 do código de barras estão incompatíveis com o código de banco informado no campo codigo- banco-destino-repasse.

## Outros Códigos

ERR - Intermitência na comunicação interna, tente novamente

