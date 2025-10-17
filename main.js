function extractDetails(body) {
  const details = {};

  // month в другом файле
  const dateMatch = body.match(/Дата въезда:\s*(\d{1,2})\.(\S+)\.(\d{4})/);
  if (dateMatch) {
    let day = dateMatch[1];
    const month = months[dateMatch[2]];
    const year = dateMatch[3];
    if (day.length === 1) {
      day = '0' + day;
    }
    details.date = `${day}/${month}/${year}`;
  } else {
    details.date = "N/A";
  }

  const dateBackMatch = body.match(/Дата отъезда:\s*(\d{1,2})\.(\S+)\.(\d{4})/);
  if (dateBackMatch) {
    let day = dateBackMatch[1];
    const month = months[dateBackMatch[2]];
    const year = dateBackMatch[3];
    if (day.length === 1) {
      day = '0' + day;
    }
    details.backdate = `${day}/${month}/${year}`;
  } else {
    details.backdate = "N/A";
  }

  const transferCodeMatch = body.match(/Код трансфера:\s*([А-Яа-яA-Za-z0-9]*)\s*Место посадки:/);
  details.transferCode = transferCodeMatch ? transferCodeMatch[1] : "N/A";

  const transferBackCodeMatch = [...body.matchAll(/Код трансфера:\s*([А-Яа-яA-Za-z0-9]+)/g)];
  details.transferBackCode = transferBackCodeMatch.length >= 2 ? transferBackCodeMatch[1][1] : "N/A";

  const passengerCountMatch = body.match(/Количество человек:\s*(\d+)/);
  details.passengerCount = passengerCountMatch ? passengerCountMatch[1] : "N/A";

  const passengerBackCountMatch = [...body.matchAll(/Количество человек:\s*(\d+)/g)];
  details.passengerBackCount = passengerBackCountMatch.length >= 2 ? passengerBackCountMatch[1][1] : "N/A";

  const pickupTimeMatch = body.match(/Предпочитаемое время отъезда:\s*(\d{1,2})(?::(\d{2}))?/);
  if (pickupTimeMatch) {
    let hours = parseInt(pickupTimeMatch[1], 10);
    const minutes = pickupTimeMatch[2] ? pickupTimeMatch[2] : '00';
    const period = hours >= 12 ? 'pm' : 'am';
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    details.pickupTime = `${hours}:${minutes}${period}`;
  } else {
    details.pickupTime = "N/A";
  }

  const pickupBackTimeMatches = [...body.matchAll(/Предпочитаемое время отъезда:\s*(\d{1,2})(?:[:.](\d{2}))?/g)];
  if (pickupBackTimeMatches.length >= 2) {
    let hours = parseInt(pickupBackTimeMatches[1][1], 10);
    const minutes = pickupBackTimeMatches[1][2] ? pickupBackTimeMatches[1][2] : '00';
    const period = hours >= 12 ? 'pm' : 'am';
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    details.pickupBackTime = `${hours}:${minutes}${period}`;
  } else {
    details.pickupBackTime = "N/A";
  }

  const pickupLocationMatch = body.match(/Место посадки:\s*([\s\S]*?)\n/);
  details.pickupLocation = pickupLocationMatch ? pickupLocationMatch[1].trim() : "N/A";

  const pickupBackLocationMatch = [...body.matchAll(/Место посадки:\s*([\s\S]*?)\n/g)];
  details.pickupBackLocation = pickupBackLocationMatch.length >= 2 ? pickupBackLocationMatch[1][1] : "N/A";

  const dropoffLocationMatch = body.match(/Место высадки:\s*([\s\S]*?)(?=Количество человек:|$)/);
  details.dropoffLocation = dropoffLocationMatch ? dropoffLocationMatch[1].replace(/\n/g, ' ').trim() : "N/A";

  const dropoffBackLocationMatch = [...body.matchAll(/Место высадки:\s*([\s\S]*?)(?=Количество человек:|$)/g)];
  details.dropoffBackLocation = dropoffBackLocationMatch.length >= 2 ? dropoffBackLocationMatch[1][1].replace(/\n/g, ' ').trim() : "N/A";

  const lastNameMatch = body.match(/Фамилия:\s*([\w\s,]+)/);
  const firstNameMatch = body.match(/Имя:\s*([\w\s,]+)/);

  let lastNames = lastNameMatch ? lastNameMatch[1].split(',').map(name => name.trim()) : [];
  let firstNames = firstNameMatch ? firstNameMatch[1].split(',').map(name => name.trim()) : [];

  details.firstName = firstNames[0];

  let combinedNames = [];
  for (let i = 0; i < Math.max(lastNames.length, firstNames.length); i++) {
    let lastName = lastNames[i] || '';
    let firstName = firstNames[i] || '';
    combinedNames.push(`${lastName} ${firstName}`);
  }

  details.name = `${combinedNames.join(', ')}`;

  const emailMatch = body.match(/Контактный e-mail:\s*([\s\S]*?)\n/);
  details.email = emailMatch ? emailMatch[1].trim() : "N/A";

  const phoneMatch = body.match(/Контактный телефон:\s*([\s\S]*?)\n/);
  details.phone = phoneMatch ? phoneMatch[1].trim() : "N/A";

  return details;
}

function getDraftBody(body) {
  var codes1 = ["БК01", "БК04", "БК05", "БК06", "БК07", "КК09", "КК10"];
  var codes2 = ["БК03", "ПТ01", "ПТ02", "ПТ03", "СР01", "СР02", "СР03"];
  var codes3 = ["ПТ04", "ПТ05", "ПТ06", "ПТ07", "КК07", "КК08", "СР04", "СР05", "СР06", "СР07", "СР08", "СР09", "ТТ01", "ТТ02", "ТТ03"];
  var codes4 = ["SB01", "SB02", "SB03", "SB05", "SB06", "SB07", "SB08", "SB09"];
  var codes5 = ["БК02", "КК01", "КК02", "КК03", "КК04", "КК05", "КК06"];
  var codes6 = ["SB04"];

  var transferCode = body.match(/Код трансфера:\s*([А-Яа-яA-Za-z0-9]+)/);
  var code = transferCode ? transferCode[1] : "";

  let selectedResponse;

  // шаблоны ответов лежат в другом файле
  switch (true) {
    case codes1.includes(code):
      selectedResponse = response1;
      break;
    case codes2.includes(code):
      selectedResponse = response2;
      break;
    case codes3.includes(code):
      selectedResponse = response3;
      break;
    case codes4.includes(code):
      selectedResponse = response4;
      break;
    case codes5.includes(code):
      selectedResponse = response5;
      break;
    case codes6.includes(code):
      selectedResponse = response6;
      break;
    default:
      selectedResponse = response2;
  }

  const details = extractDetails(body);

  // проверка на аэропорт
  if (
    suwarnabhumiNames.includes(details.pickupLocation.toLowerCase()) ||
    details.pickupLocation.toLowerCase().includes('суварнабхуми') ||
    details.pickupLocation.toLowerCase().includes('bkk') ||
    details.pickupLocation.toLowerCase().includes('вкк')
  ) {
    details.pickupLocation = 'SWB BKK ()';
    let textToRemove = `<p>При выезде из города: Просим вас сообщить нам номер комнаты...`;
    selectedResponse = selectedResponse.replace(textToRemove, '');
  }
  if (suwarnabhumiNames.includes(details.pickupBackLocation.toLowerCase())) {
    details.pickupBackLocation = 'SWB BKK';
  }

  // если больше 4 человек
  if (details.passengerCount > 3) {
    selectedResponse = selectedResponse.replace(
      'здравствуйте!</p>',
      `здравствуйте!</p><p>Есть ли в компании дети до 7 лет?</p>`
    );
  }

  // обращение к человеку
  if (details.firstName) {
    const russianName = russianNames[details.firstName.toLowerCase()] || '';
    selectedResponse = selectedResponse.replace(', здравствуйте!', `${russianName}, здравствуйте!`);
  }

  // цена
  let price = prices[details.transferCode] || 'УТОЧНИТЬ Цену THB';

  // исправляем телефон
  let phoneNumber = details.phone;
  phoneNumber[0] === '8'
    ? (phoneNumber = phoneNumber.replace('8', '+7'))
    : phoneNumber[0] === '7'
      ? (phoneNumber = phoneNumber.replace('7', '+7'))
      : '';

  // имя в шаблон
  selectedResponse = selectedResponse.replace('Ищите табличку MR', `Ищите табличку MR ${details.name}`);

  const detailsString = `[${details.date}, MR ${details.name}, ${price}, ${details.passengerCount} pax, pickup at ${details.pickupTime} from ${details.pickupLocation} go to ${details.dropoffLocation} // tel. ${phoneNumber}, ${details.email}]`;
  selectedResponse = selectedResponse.replace('[details]', detailsString);

  if (details.date === "N/A" && details.backdate !== "N/A") {
    details.passengerBackCount = details.passengerCount;
    details.pickupBackTime = details.pickupTime;
    selectedResponse = selectedResponse.replace(detailsString, "");
  }

  const detailsBackString = (details.backdate && details.backdate !== "N/A")
    ? `[${details.backdate}, MR ${details.name}, ${price}, ${details.passengerBackCount} pax, pickup at ${details.pickupBackTime} from ${details.pickupBackLocation} go to ${details.dropoffBackLocation} // tel. ${phoneNumber}, ${details.email}]`
    : "";

  if (detailsBackString) {
    selectedResponse = selectedResponse.replace('[details back]', detailsBackString);
  } else {
    selectedResponse = selectedResponse.replace(/\n?\[details back]\n?/, '');
  }

  // для женщин
  const found = femaleNames.some(name =>
    details.name.toLowerCase().includes(name.toLowerCase())
  );
  if (found) {
    selectedResponse = selectedResponse.replace(/MR/g, "MRS");
  }

  return selectedResponse;
}

function createDraftsFromTransferEmails() {
  var threads = GmailApp.search('subject:"Transfer => " in:inbox newer_than:4h');
  var specificEmail = '<EMAIL_ADDRESS>'; // заменено

  for (var i = 0; i < threads.length; i++) {
    var thread = threads[i];
    var messages = thread.getMessages();

    for (var j = 0; j < messages.length; j++) {
      var message = messages[j];
      var phoneMatchM = message.getPlainBody().match(/Контактный телефон:\s*([\s\S]*?)\n/);
      phoneMatchM = phoneMatchM ? phoneMatchM[1].trim() : "N/A";

      var firstNameMatchvv = message.getPlainBody().match(/Имя:\s*([\w\s,]+)/);
      firstNameMatchvv = firstNameMatchvv ? firstNameMatchvv[1].trim() : "N/A";

      var hasReplyOrDraft = false;

      for (var k = 0; k < messages.length; k++) {
        if (
          messages[k].getThread().getId() === thread.getId() &&
          messages[k].getFrom() === specificEmail
        ) {
          hasReplyOrDraft = true;
          break;
        }
      }

      var drafts = GmailApp.getDrafts();
      for (var l = 0; l < drafts.length; l++) {
        var draft = drafts[l];
        var draftMessage = draft.getMessage();
        if (
          draftMessage.getThread().getId() === thread.getId() &&
          draftMessage.getBody().indexOf(phoneMatchM) !== -1 &&
          draftMessage.getBody().indexOf(firstNameMatchvv) !== -1
        ) {
          hasReplyOrDraft = true;
          break;
        }
      }

      if (!hasReplyOrDraft) {
        var body = getDraftBody(message.getPlainBody());
        if (body.indexOf("[N/A, MR , УТОЧНИТЬ Цену THB, N/A pax, pickup at N/A from N/A go to N/A // tel. N/A, N/A]") === -1) {
          message.createDraftReply('', { htmlBody: body });
        }
        message.markUnread();
      }
    }
  }
}

function createDraftsFromUnreadTransferEmail() {
  const searchText = `*Это неподтвержденное бронирование`;
  const threads = GmailApp.search('subject:"Transfer => " in:inbox is:unread');
  const specificEmail = '<EMAIL_ADDRESS>'; // заменено

  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    const messages = thread.getMessages();
    let count = 0;

    for (let j = 0; j < messages.length; j++) {
      const message = messages[j];
      if (message.getPlainBody().indexOf(searchText) === 0) {
        count++;
      }
    }

    if (count === messages.length) {
      for (let j = 0; j < messages.length; j++) {
        const message = messages[j];
        if (message.getPlainBody().indexOf(searchText) === 0) {
          const body = getDraftBody(message.getPlainBody());
          const options = { htmlBody: body };

          if (body.includes('SWB BKK ()') && body.includes('ARRIVAL FLOOR')) {
            const gate3ID = '<FILE_ID>'; // заменено
            options.attachments = [DriveApp.getFileById(gate3ID).getAs(MimeType.JPEG)];
          }
          message.createDraftReply('', options);
        }
      }
    }
  }
}


//эта функция удаляет уведомления и создаёт черновики на новые трансферы 
function deleteNotifications() {

  //ищем письма на удаление
  var threads = GmailApp.search('((from:calendar-notification@google.com subject:"Уведомление") OR (from: subject:"Alert") OR (from:no-reply@agoda.com subject:"Reminder: Would you recommend") OR (from:no-reply@agoda.com subject:"would you recommend") OR (from:noreply@booking.com subject:"Оцените")) in:inbox newer_than:1h');
  var deletedMsgCount = 0;

  //удаляем письма
  for (var i = 0; i < threads.length; i++) {
    var thread = threads[i];
    thread.moveToTrash(); // переместить всю цепочку писем в корзину
    deletedMsgCount++;
  }

  Logger.log(`удалено писем - ${deletedMsgCount}`)

  //создаём черновики на новые трансферы
  createDraftsFromUnreadTransferEmail();

}