<?xml version="1.0" encoding="UTF-8" ?>
<Package name="18_Denni_Project.zip" format_version="5">
    <Manifest src="manifest.xml" />
    <BehaviorDescriptions>
        <BehaviorDescription name="behavior" src="behavior_1" xar="behavior.xar" />
    </BehaviorDescriptions>
    <Dialogs>
        <Dialog name="ExampleDialog" src="behavior_1/ExampleDialog/ExampleDialog.dlg" />
        <Dialog name="introduction" src="introduction/introduction.dlg" />
        <Dialog name="Bird" src="Bird/Bird.dlg" />
        <Dialog name="YesNo" src="YesNo/YesNo.dlg" />
        <Dialog name="Continueorstop" src="Continueorstop/Continueorstop.dlg" />
        <Dialog name="Crab" src="Crab/Crab.dlg" />
        <Dialog name="Cat" src="Cat/Cat.dlg" />
    </Dialogs>
    <Resources>
        <File name="elephant" src="behavior_1/elephant.ogg" />
        <File name="buzzer-or-wrong-answer-20582" src="buzzer-or-wrong-answer-20582.mp3" />
        <File name="correct-choice-43861" src="correct-choice-43861.mp3" />
    </Resources>
    <Topics>
        <Topic name="ExampleDialog_enu" src="behavior_1/ExampleDialog/ExampleDialog_enu.top" topicName="ExampleDialog" language="en_US" nuance="enu" />
        <Topic name="introduction_enu" src="introduction/introduction_enu.top" topicName="introduction" language="en_US" nuance="enu" />
        <Topic name="Bird_enu" src="Bird/Bird_enu.top" topicName="Bird" language="en_US" nuance="enu" />
        <Topic name="YesNo_enu" src="YesNo/YesNo_enu.top" topicName="YesNo" language="en_US" nuance="enu" />
        <Topic name="Continueorstop_enu" src="Continueorstop/Continueorstop_enu.top" topicName="Continueorstop" language="en_US" nuance="enu" />
        <Topic name="Crab_enu" src="Crab/Crab_enu.top" topicName="Crab" language="en_US" nuance="enu" />
        <Topic name="Cat_enu" src="Cat/Cat_enu.top" topicName="Cat" language="en_US" nuance="enu" />
    </Topics>
    <IgnoredPaths />
    <Translations auto-fill="en_US">
        <Translation name="translation_en_US" src="translations/translation_en_US.ts" language="en_US" />
    </Translations>
</Package>
