import { Selector, ClientFunction } from 'testcafe';

fixture('GrabDocs Tests')
    .page('https://app.grabdocs.com/login');

const GMAIL    = '';
const PASSWORD = '';
const SPEED    = 0.4;

test('Create and Join Meeting', async t => {
    const emailField    = Selector('input').nth(0);
    const passwordField = Selector('input[type="password"]');
    const loginButton   = Selector('button[type="submit"]');

    //Type email
    await t
        .click(emailField)
        .wait(500)
        .typeText(emailField, GMAIL, { speed: SPEED })
        .wait(800);

    //Press Enter to continue
    await t
        .pressKey('enter')
        .wait(1500);

    //Type password
    await t
        .click(passwordField)
        .wait(500)
        .typeText(passwordField, PASSWORD, { speed: SPEED })
        .wait(800);

    //Click login
    await t
        .click(loginButton)
        .wait(1500);

    //Wait for manual verification
    await t.wait(20000);

    //Navigate to video meeting page
    await t.navigateTo('https://app.grabdocs.com/video-meeting');
    await t.wait(2000);

    //Click Create Meeting button
    const createMeetingBtn = Selector('button').withText('Create Meeting');
    await t
        .click(createMeetingBtn)
        .wait(1500);

    //Enter meeting name
    const meetingNameField = Selector('input[placeholder="Enter meeting name"]');
    await t
        .click(meetingNameField)
        .wait(400)
        .typeText(meetingNameField, 'Test Meeting', { speed: SPEED })
        .wait(600);

    //Check Recording - click the label text
    const recordingLabel = Selector('label').withText(/recording/i);
    await t
        .click(recordingLabel)
        .wait(600);

    //Click Create Meeting inside the modal
    const createBtn = Selector('button').withText('Create Meeting').nth(-1);
    await t
        .click(createBtn)
        .wait(2000);

    //Override clipboard.writeText to capture the invitation text when copy icon is clicked
    const setupClipboardCapture = ClientFunction(() => {
        window['__clipboardText'] = '';
        navigator.clipboard.writeText = (text) => {
            window['__clipboardText'] = text;
            return Promise.resolve();
        };
    });
    const getClipboardText = ClientFunction(() => window['__clipboardText']);

    await setupClipboardCapture();

    //Click the clipboard/copy icon on the first meeting card
    const copyIcon = Selector('[title*="copy" i], [aria-label*="copy" i], [title*="clipboard" i], [aria-label*="clipboard" i], [title*="invite" i]').nth(0);
    await t.expect(copyIcon.exists).ok('Copy icon not found', { timeout: 8000 });
    await t.click(copyIcon).wait(1000);

    //Extract the full join URL from the captured invitation text
    const invitationText = await getClipboardText();
    await t.expect(invitationText.length).gt(0, 'Clipboard was empty — copy icon may not have triggered');
    const joinUrlMatch = invitationText.match(/https:\/\/app\.grabdocs\.com\/join-meeting\?meeting_id=[^\s]+/);
    const joinUrl = joinUrlMatch ? joinUrlMatch[0] : '';
    await t.expect(joinUrl.length).gt(0, 'Could not find join URL in invitation text');

    await t.navigateTo(joinUrl);
    await t.wait(1500);

    //Click Join Meeting button on the join page
    const joinMeetingPageBtn = Selector('button').withText(/join meeting/i);
    await t
        .click(joinMeetingPageBtn)
        .wait(2000);

    //Get Started page — clear and enter name, then click Join Now
    const nameField = Selector('input').nth(0);
    await t.expect(nameField.exists).ok('Name field not found on Get Started page', { timeout: 10000 });
    await t
        .click(nameField)
        .wait(400)
        .selectText(nameField)
        .typeText(nameField, 'Stan', { speed: SPEED, replace: true })
        .wait(600);

    const joinNowBtn = Selector('button').withText('Join Now');
    await t.expect(joinNowBtn.exists).ok('Join Now button not found', { timeout: 10000 });
    await t
        .click(joinNowBtn)
        .wait(3000);

    //Open chat panel — find the chat button by class or data attribute
    const chatIcon = Selector('[class*="chat"], [data-testid*="chat"], [class*="Chat"]').nth(0);
    await t.expect(chatIcon.exists).ok('Chat icon not found', { timeout: 10000 });
    await t
        .click(chatIcon)
        .wait(1000);

    //Type and send a message
    const chatInput = Selector('input[placeholder*="say something" i], textarea[placeholder*="say something" i]').nth(0);
    await t.expect(chatInput.exists).ok('Chat input not found', { timeout: 5000 });
    await t
        .click(chatInput)
        .wait(400)
        .typeText(chatInput, 'Hello from TestCafe!', { speed: SPEED })
        .wait(400)
        .pressKey('enter')
        .wait(1500);

    //Verify the message appears in the chat
    const sentMessage = Selector('*').withText('Hello from TestCafe!');
    await t.expect(sentMessage.exists).ok('Sent message not visible in chat', { timeout: 5000 });
});
