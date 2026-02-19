// swift-tools-version: 6.2

import PackageDescription

let package = Package(
    name: "TaskManager",
    platforms: [
        .macOS(.v26),
        .iOS(.v26)
    ],
    products: [
        .library(
            name: "TaskManagerShared",
            targets: ["TaskManagerShared"]
        )
    ],
    dependencies: [],
    targets: [
        .target(
            name: "TaskManagerShared",
            dependencies: [],
            path: "Shared",
            resources: [
                .process("Resources"),
                .process("Models/TaskManager.xcdatamodeld")
            ]
        ),
        .executableTarget(
            name: "TaskManagerMac",
            dependencies: ["TaskManagerShared"],
            path: "macOS"
        ),
        .testTarget(
            name: "TaskManagerTests",
            dependencies: ["TaskManagerShared"],
            path: "Tests/UnitTests"
        ),
        .testTarget(
            name: "TaskManagerIntegrationTests",
            dependencies: ["TaskManagerShared"],
            path: "Tests/IntegrationTests"
        )
    ]
)
